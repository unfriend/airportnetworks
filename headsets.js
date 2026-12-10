// The headset overview (headsets.html; tools/bench/SPEC.md 41, plan row HO): the test relay's bench headsets on a laptop or a
// tablet. It reads GET /api/bench every 5 s while the page is shown (the pages in bench mode and the adb helpers, with their
// care), the jobs queued and running, and preflight's table every minute; and it posts the overview's own one-step jobs (from:
// 'overview', a ttl of 60 s, for one headset by its page's id): a screenshot, bench mode on (the helper's open), renew, bench mode
// off, the day's settings read, a reload. The relay's password is kept for this tab only (sessionStorage) unless Remember is
// ticked (localStorage relayTokens, per origin, as the app keeps it), goes only into the Authorization header, and is dropped
// from the tab after 30 idle minutes (the last touch kept in the tab's sessionStorage, so a reload does not start them afresh; a
// remembered password opens a new tab again). Every text from the relay goes in as textContent.
(() => {
  'use strict';
  const POLL = 5000, PF_POLL = 60000, PICS_POLL = 60000, IDLE = 30 * 60 * 1000, SEEN_OK = 30, GAP = 10000, KEY = 'headsetsToken', OUT = 'headsetsOut', IN = 'headsetsInput';
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
  const S = { token: '', data: null, jobs: [], pf: {}, pfAt: 0, picsAt: 0, upLast: 0, restarted: false, timer: 0, cards: new Map(), seen: new Map(),
    shots: new Map(), pend: new Map(), said: new Map(), asked: new Map(), lastInput: Date.now(), inSaved: 0, busy: false, nobench: false, gen: 0, okAt: 0, failAt: 0, gapT: 0 };
  // (gen: bumped by every sign-out, so a read still on its way when the tab signs out draws nothing and keeps no picture; okAt
  // and failAt: the last good and the last failed read of the relay, so a card's ages count the time since the last good one)

  // ---- the password: this tab (sessionStorage), or remembered on this device (localStorage relayTokens, as the app keeps it)
  const ORIGIN = location.origin;
  const ss = { get: k => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) { /* storage blocked */ } } };
  const kept = () => { try { const o = JSON.parse(localStorage.getItem('relayTokens') || '{}'); return o && typeof o === 'object' && !Array.isArray(o) && typeof o[ORIGIN] === 'string' ? o[ORIGIN] : ''; } catch (e) { return ''; } };
  function keep(t) {
    try { const o = JSON.parse(localStorage.getItem('relayTokens') || '{}'); const all = o && typeof o === 'object' && !Array.isArray(o) ? o : {}; if (t) all[ORIGIN] = t; else delete all[ORIGIN]; localStorage.setItem('relayTokens', JSON.stringify(all)); } catch (e) { /* storage blocked */ }
  }
  function say(text, bad) { const s = $('state'); s.textContent = text || ''; s.classList.toggle('bad', !!bad); }
  function askPassword(why, bad) {
    stop();
    $('pw').hidden = false; $('forget').hidden = !kept() && !ss.get(KEY);
    $('pwKept').hidden = !kept();
    $('pwIn').value = '';
    say(why || 'The relay\'s password opens the overview.', bad);
    setTimeout(() => { try { $('pwIn').focus(); } catch (e) { /* not shown */ } }, 0);
  }
  // (the last touch, kept in the tab at most every 10 s: a reload reads it, so the idle half hour is not restarted by a reload)
  function touch() { S.lastInput = Date.now(); if (S.token && S.lastInput - S.inSaved > 10000) { S.inSaved = S.lastInput; ss.set(IN, String(S.lastInput)); } }
  const idle = () => !!S.token && Date.now() - S.lastInput > IDLE;
  function signIn(t, remember) {
    S.token = t; ss.set(KEY, t); ss.set(OUT, '');
    if (remember) keep(t);
    $('pw').hidden = true; $('forget').hidden = false;
    S.inSaved = 0; touch();
    say('Reading the headsets ...');
    start();
  }
  // signed out: the tab's copy dropped, the pictures let go, the cards cleared; a remembered password stays, used again only by
  // its button (so 30 idle minutes are not undone by itself)
  function signOut(why) {
    S.gen++;
    S.token = ''; ss.set(KEY, ''); ss.set(OUT, '1'); ss.set(IN, '');
    for (const s of S.shots.values()) URL.revokeObjectURL(s.url);
    S.shots.clear(); S.pend.clear(); S.seen.clear(); S.cards.clear(); S.asked.clear(); S.data = null; S.jobs = []; S.pf = {}; S.pfAt = 0; S.picsAt = 0; S.okAt = 0; S.failAt = 0;
    $('cards').textContent = '';
    askPassword(why);
  }

  // ---- the relay, by this page's own origin; the password as a header, never in an address
  async function call(p, o = {}) {
    if (!S.token) throw Object.assign(new Error('signed out'), { status: 401 });
    const r = await fetch(p, { method: o.body ? 'POST' : 'GET', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: Object.assign({ Authorization: 'Bearer ' + S.token }, o.body ? { 'Content-Type': 'application/json' } : {}), body: o.body ? JSON.stringify(o.body) : undefined });
    if (r.status === 401) { signOut('The relay did not take the password.'); throw Object.assign(new Error('password'), { status: 401 }); }
    return r;
  }
  const jsonOf = async r => { try { return await r.json(); } catch (e) { return {}; } };

  // ---- reading: the bench, the jobs, preflight's table, the last screenshots
  function stop() { if (S.timer) clearTimeout(S.timer); S.timer = 0; }
  function start() { stop(); tick(); }
  const live = g => g === S.gen && !!S.token;   // (a read begun in this signed-in stretch, still wanted)
  async function tick() {
    stop();
    if (!S.token) return;
    if (idle()) { signOut('Signed out after 30 idle minutes.'); return; }
    if (document.visibilityState === 'hidden') { S.timer = setTimeout(tick, 1000); return; }
    const g = S.gen;
    try {
      const r = await call('/api/bench');
      const j = await jsonOf(r);
      if (!live(g)) return;
      if (r.status === 404 && /no bench/.test(String(j.error || ''))) { S.nobench = true; $('cards').textContent = ''; say('This relay has no bench: the overview shows the test relay\'s bench headsets only.', true); return; }
      if (!r.ok) throw new Error(j.error || 'the relay answered ' + r.status);
      S.nobench = false;
      const up = j.cpu && +j.cpu.up || 0;
      // (after a push to dev the relay starts afresh: for about a minute it has heard from nobody)
      if (S.upLast && up && up < S.upLast) S.restarted = true;
      S.upLast = up;
      const q = await call('/api/bench/jobs?state=queued,running&limit=200');
      const jobs = q.ok ? ((await jsonOf(q)).jobs || []) : [];
      if (!live(g)) return;
      S.data = j; S.jobs = jobs; S.okAt = Date.now();
      if (Date.now() - S.pfAt > PF_POLL) { S.pfAt = Date.now(); readPf(); }
      if (Date.now() - S.picsAt > PICS_POLL) { S.picsAt = Date.now(); readPics(); }
      draw();
    } catch (e) {
      if (e.status === 401 || !live(g)) return;
      S.failAt = Date.now();
      draw();   // (the cards' ages go on counting from the last good read; past 30 s their buttons are off)
      say('Could not read the relay (' + String(e.message || e).slice(0, 120) + '): trying again.', true);
    }
    if (live(g)) S.timer = setTimeout(tick, POLL);
  }
  async function readPf() {
    const g = S.gen;
    try {
      const r = await call('/api/bench/preflight');
      if (!r.ok) return;
      const j = await jsonOf(r), m = {};
      if (!live(g)) return;
      for (const row of Array.isArray(j.rows) ? j.rows : []) if (row && typeof row.name === 'string') m[row.name] = row;
      S.pf = m; draw();
    } catch (e) { /* the next minute */ }
  }
  // the newest screenshot the overview took for each headset, from the jobs that ended done (once a minute; a picture fetched once)
  async function readPics() {
    const g = S.gen;
    try {
      const r = await call('/api/bench/jobs?state=done&limit=200');
      if (!r.ok || !live(g)) return;
      const list = ((await jsonOf(r)).jobs || []).filter(x => x && x.from === 'overview' && x.to === 'adb' && /^Screenshot/.test(x.label || ''));
      const newest = new Map();
      for (const x of list) if (!newest.has(x.hs) || newest.get(x.hs).ended < x.ended) newest.set(x.hs, x);
      for (const [hs, x] of newest) if (live(g) && (!S.shots.has(hs) || S.shots.get(hs).id !== x.id && S.shots.get(hs).at < x.ended)) await fetchShot(hs, x.id, x.ended, g);
    } catch (e) { /* the next minute */ }
  }
  async function fetchShot(hs, id, at, g0) {
    const gen = g0 == null ? S.gen : g0;
    const g = await call('/api/bench/jobs/' + encodeURIComponent(id));
    if (!g.ok || !live(gen)) return false;
    const rec = await jsonOf(g), d = Array.isArray(rec.devshots) ? rec.devshots.find(x => x && x.n === 1) : null;
    if (!d) return false;
    const r = await call('/api/bench/jobs/' + encodeURIComponent(id) + '/devshot/1');
    if (!r.ok || !live(gen)) return false;
    const blob = await r.blob();
    if (!live(gen)) return false;   // (signed out meanwhile: no picture made, none kept)
    const url = URL.createObjectURL(blob), old = S.shots.get(hs);
    if (old) URL.revokeObjectURL(old.url);
    S.shots.set(hs, { id, url, at: at || rec.ended || Date.now() });
    draw();
    return true;
  }

  // ---- what a card holds: a helper (by its name) and the page in bench mode it serves (by the page's id)
  const hhmm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const ago = s => (s < 60 ? Math.round(s) + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : Math.round(s / 3600) + ' h');
  const DEVS = { 'quest-2': 'Quest 2', 'quest-3': 'Quest 3', 'quest-3s': 'Quest 3S', 'quest-pro': 'Quest Pro' };
  function models(d) {
    const out = new Map(), heads = Array.isArray(d.headsets) ? d.headsets : [], helpers = Array.isArray(d.adb) ? d.adb : [], used = new Set();
    for (const a of helpers) {
      const key = a.name || (a.hs !== 'adb' ? a.hs : 'helper (' + (a.kind || 'quest') + ')');
      const page = a.hs !== 'adb' ? heads.find(h => h.hs === a.hs) : heads.find(h => h.adb && h.adb.as === 'adb' && (h.adb.name || '') === (a.name || ''));
      if (page) used.add(page.hs);
      if (!out.has(key) || (out.get(key).helper.seen || 0) < a.seen) out.set(key, { key, helper: a, page: page || null });
    }
    for (const h of heads) if (!used.has(h.hs)) out.set(h.hs, { key: h.hs, helper: null, page: h });
    return out;
  }
  // (each row says where its value came from and how old it is: the page's hello, the helper's look, preflight's read or the
  // relay; lag: the seconds since the relay was last read, added to every age, so a relay that stops answering ages them all)
  const PHASES = { enter: 'on, waiting for the headset view (Enter AR or VR)', idle: 'on, ready for jobs', busy: 'on, running a job', lost: 'on, cannot reach the relay' };
  const lagOf = () => (S.okAt ? Math.max(0, (Date.now() - S.okAt) / 1000) : 0);
  function facts(m, now, lag) {
    const a = m.helper, p = m.page, R = (p && p.report) || {}, c = (a && a.care) || {}, hs = p ? p.hs : a && a.hs !== 'adb' ? a.hs : '';
    const model = String(R.model || '') || DEVS[c.dev] || '';
    const q2 = /quest\s*2/i.test(model) || c.dev === 'quest-2';
    const F = [], mark = (k, v, warn, faint, src) => F.push({ k, v, warn: !!warn && !q2, faint: !!faint, src: src || '' });
    // (a Quest 2 is not officially supported: its readings are shown as plain notes, never worded or coloured as faults)
    const fault = (word, cond) => (cond && !q2 ? word : '');
    const pAge = p ? (+p.ago || 0) + lag : null, aAge = a ? (+a.ago || 0) + lag : null;
    const careAge = c.at ? Math.max(0, (now - c.at) / 1000) + (c.look != null ? c.look : 0) + lag : null;
    const own = (x0) => (c.at && x0 != null ? Math.max(0, (now - c.at) / 1000) + x0 + lag : careAge);
    const src = (who, s) => who + ', ' + (s == null ? 'age unknown' : ago(s) + ' ago');
    const fromPage = p ? src('page', pAge) : '', fromHelper = src('helper', careAge);
    const run = S.jobs.filter(x => x.state === 'running' && hs && x.hs === hs), queued = S.jobs.filter(x => x.state === 'queued' && hs && x.hs === hs);
    const jobOn = !!(p && p.job) || run.length > 0;
    // bench mode: the page's word; with no page listed, the helper's held (it keeps the page closed since bench mode was switched
    // off from the overview: the page, silent, leaves the relay's list after ten minutes), only while the helper was heard within
    // 30 s (HO review: a helper gone quiet holds nothing any more), else not in bench mode. HO fix 2: a helper that asks as adb
    // (its hold kept without the page's id) cannot be reached from here: said, the way to open it in the card's note
    const held = !!(a && c.held && aAge != null && aAge <= SEEN_OK);
    let bench, bsrc = fromPage || src('relay', lag);
    if (!p && held) { bench = 'off (switched off from the overview): its helper keeps the bench page closed ' + (a.hs === 'adb' ? 'and has not read the page\'s id, so Bench mode on cannot reach it (below: how to open it)' : 'until Bench mode on is pressed'); bsrc = src('helper', own(0)); }
    else if (!p) bench = 'not in bench mode';
    else if (p.phase === 'off') bench = 'off' + (p.why ? ' (' + p.why + ')' : '');
    else if (p.phase === 'held') bench = 'held: ' + (p.why || 'waiting');
    else bench = (PHASES[p.phase] || 'on, ' + (p.phase || 'ready for jobs')) + (p.why ? ': ' + p.why : '');
    mark('Bench mode', bench, p && p.phase === 'held', false, bsrc);
    // (when it ends: the ms left as the hello was made, less the hello's age, so neither clock matters; an older page's until
    // against the relay's clock)
    if (p && p.phase !== 'off' && (R.endsIn > 0 || R.until > 0)) {
      const left = R.endsIn > 0 ? R.endsIn - pAge * 1000 : R.until - now - lag * 1000, end = Date.now() + left;
      const mins = Math.max(1, Math.round(left / 60000)), inW = left <= 0 ? 'now' : 'in ' + (mins < 60 ? mins + ' min' : Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min');
      mark('Ends at', hhmm(end) + ' (' + inW + ')' + (left < 3600000 && !q2 ? ': Renew keeps it on' : ''), left < 3600000, false, fromPage);
    }
    if (p) {
      const xr = p.xr === 'ar' ? 'AR' : p.xr === 'vr' ? 'VR' : 'none';
      mark('Session', xr + (R.story ? ', ' + R.story + (R.mode ? ' (' + R.mode + ')' : '') : ''), false, false, fromPage);
      const stale = R.served && R.servedShell && R.shell && R.shell.id && R.servedShell !== R.shell.id;
      mark('Release', (R.release || '?') + (stale ? ': an older shell, the site serves ' + R.served : ''), stale, false, fromPage);
    }
    // battery: the page's own word, else the helper's
    const pb = typeof R.battery === 'string' && /^\d{1,3}\+?$/.test(R.battery) ? R.battery : '';
    if (pb) mark('Battery', parseInt(pb, 10) + ' %' + (pb.endsWith('+') ? ', charging' : ''), parseInt(pb, 10) < 20 && !pb.endsWith('+'), false, fromPage);
    else if (c.bat != null) mark('Battery', c.bat + ' %' + (c.chg ? ', charging' : ''), c.bat < 20 && !c.chg, false, src('helper', own(c.blook)));
    else mark('Battery', 'unknown', false, true);
    // volume: the helper's reading, else preflight's dated row
    const pf = (a && a.name && S.pf[a.name]) || (hs && S.pf[hs]) || null;
    if (c.vol != null) mark('Volume', c.vol + ' %' + (c.mute ? (q2 ? ', muted' : ', MUTED') : ''), c.mute || c.vol < 20 || c.vol > 45, false, src('helper', own(c.vlook)));
    else if (pf && pf.vol && pf.vol.say) mark('Volume', q2 ? String(pf.vol.say).replace(/,? ?(LOW|LOUD)\b/, '').replace('MUTED', 'muted') : pf.vol.say, pf.vol.ok === false, false, 'the day\'s settings, checked at ' + hhmm(pf.at));
    else mark('Volume', 'unknown', false, true);
    // depth: the page's word, aged by its hello; never a yes from the model alone. A Quest 2 has no depth sensing at all
    const dp = R.depth, dAge = dp && dp.ago >= 0 ? dp.ago + pAge * 1000 : -1;
    const dw = q2 ? 'none (Quest 2)' : !dp ? 'unknown' : pAge > 15 ? 'unknown (the page was last heard ' + ago(pAge) + ' ago)'
      : dp.s === 'granted' ? (dAge >= 0 && dAge < 3000 ? 'granted, frames arriving' : 'granted, no frames ' + (dAge >= 0 ? 'for ' + ago(dAge / 1000) : 'yet'))
      : dp.s === 'none' ? 'not given by the browser' : dp.s === 'less' ? 'AR asked for less' : dp.s === 'noar' ? 'not in AR now' : 'unknown';
    mark('Depth', dw, !q2 && dp && dp.s === 'none' && p && p.xr === 'ar', !q2 && (!dp || pAge > 15), q2 ? '' : fromPage);
    // the helper's care
    if (a) {
      const paused = jobOn ? ' (not read during a job)' : '';
      if (c.heat != null || c.therm != null) mark('Heat', (c.heat != null ? c.heat + ' C' : '') + (c.soc != null ? ', chips ' + c.soc + ' C' : '') + (c.therm != null ? ', the system\'s heat level ' + c.therm + ' of 6' + fault(' (HOT: it holds the headset back)', c.therm >= 2) : '') + paused, c.therm >= 2, false, fromHelper);
      if (c.rssi != null) mark('Wi-Fi', c.rssi + ' dBm' + fault(' (weak)', c.rssi < -70), c.rssi < -70, false, fromHelper);
      if (c.free != null) mark('Free space', c.free + ' GB' + fault(' (low)', c.free < 2), c.free < 2, false, fromHelper);
      if (c.front) mark('In front', { page: 'the bench page', browser: 'Quest Browser, no bench page', shell: 'only the system\'s own screens', other: 'another app' }[c.front] || c.front, c.front === 'other' || c.front === 'shell', false, fromHelper);
      if (c.prox) mark('Worn', { close: 'counts as worn (the helper keeps it so)', open: 'counts as not worn (the screen may sleep)', none: 'not reported' }[c.prox] || c.prox, c.prox === 'open', false, fromHelper);
      mark('Helper', (a.hs === 'adb' ? 'has not read the page\'s id yet' : 'heard ' + ago(aAge) + ' ago') + (a.kind === 'phone' ? ' (a phone)' : ''), aAge > SEEN_OK);
    } else mark('Helper', 'none heard from', false, true);
    const jobs = run.map(x => 'running: ' + (x.label || x.id)).concat(queued.length ? [queued.length + ' queued'] : []);
    if (p && p.job && !run.some(x => x.id === p.job)) jobs.unshift('running: ' + p.job);
    mark('Jobs', jobs.join('; ') || 'none', false, false, src('relay', lag));
    return { F, q2, own: !!c.own, model, hs, jobOn, pf, pAge, aAge, held };
  }

  // ---- the actions (SPEC 41.3): one step a job, for this headset alone
  const ACT = {
    shot: { label: 'Screenshot', to: 'adb', step: { cmd: 'devshot', n: 1 } },
    on: { label: 'Bench mode on', to: 'adb', step: { cmd: 'open' }, ask: true },
    renew: { label: 'Renew', to: 'page', step: { cmd: 'renew' }, ask: true },
    off: { label: 'Bench mode off', to: 'page', step: { cmd: 'benchoff' }, ask: true, danger: true },
    pf: { label: 'Read the day\'s settings', to: 'adb', step: { cmd: 'preflight' } },
    reload: { label: 'Reload', to: 'page', step: { cmd: 'reload' }, ask: true },
  };
  function askText(k, name, f) {
    if (k === 'on') return ['Bench mode on for ' + name + '?', 'Quest Browser on ' + name + ' reloads at the bench address: whoever wears it loses their story and any shared room, and the helper then starts AR by itself. A browser that does not know the relay\'s password stays held until someone enters it there.', 'Switch on'];
    if (k === 'off') return ['Bench mode off on ' + name + '?', 'The page stops asking for jobs and says so to the relay; the helper no longer opens the bench page by itself until Bench mode on is pressed here. Nothing reloads, and the AR session stays as it is.', 'Switch off'];
    if (k === 'renew') return ['Renew bench mode on ' + name + '?', 'Bench mode then ends twelve hours from now instead of ' + (f.until ? 'at ' + hhmm(f.until) : 'when it would') + '. Nothing reloads.', 'Renew'];
    return ['Reload the page on ' + name + '?', 'The bench page reloads onto the release the site serves. The session ends; the helper starts AR again.', 'Reload'];
  }
  function confirmAsk(k, name, f, own) {
    return new Promise(done => {
      const [t, x, yes] = askText(k, name, f);
      $('askTitle').textContent = t; $('askText').textContent = x; $('askYes').textContent = yes;
      $('askMark').hidden = !own; $('askMark').textContent = own ? 'This is the owner\'s headset: someone may be wearing it.' : '';
      $('ask').hidden = false;
      const end = v => { $('ask').hidden = true; $('askYes').onclick = $('askNo').onclick = null; document.removeEventListener('keydown', esc); done(v); };
      const esc = e => { if (e.key === 'Escape') end(false); };
      $('askYes').onclick = () => end(true); $('askNo').onclick = () => end(false);
      document.addEventListener('keydown', esc);
      setTimeout(() => $('askNo').focus(), 0);
    });
  }
  async function act(k, m, f) {
    const A = ACT[k], name = (m.helper && m.helper.name) || f.hs, g = S.gen;
    if (S.pend.has(m.key)) return;
    const R = m.page && m.page.report, end = R && R.endsIn > 0 ? Date.now() + R.endsIn - (f.pAge || 0) * 1000 : R ? R.until : 0;
    if (A.ask && !(await confirmAsk(k, name, { until: end }, f.own))) return;
    if (!live(g)) return;
    // (one step, its fields fixed: preflight takes no name from here, the helper's own row is its own)
    const step = Object.assign({}, A.step);
    S.pend.set(m.key, { k, id: '', at: Date.now() });
    note(m.key, A.label + ': asking ...');
    try {
      const r = await call('/api/bench/jobs', { body: { v: 1, label: A.label + ' (overview)', to: A.to, hs: f.hs, from: 'overview', ttl: 60, steps: [step] } });
      const j = await jsonOf(r);
      if (!live(g)) return;
      if (r.status === 201 || r.status === 429) S.asked.set(f.hs, r.status === 201 ? Date.now() : Date.now() - GAP + 1000 * Math.max(1, Math.min(10, +r.headers.get('Retry-After') || 10)));
      if (r.status !== 201) { S.pend.delete(m.key); note(m.key, A.label + ': ' + (j.error || 'refused (' + r.status + ')'), true); return; }
      S.pend.get(m.key).id = j.id;
      note(m.key, A.label + ': waiting for the ' + (A.to === 'adb' ? 'helper' : 'page') + ' (job ' + j.id + ')');
      follow(m.key, j.id, k, f.hs);
    } catch (e) { S.pend.delete(m.key); if (e.status !== 401) note(m.key, A.label + ': not sent (' + String(e.message || e).slice(0, 80) + ')', true); }
  }
  // a posted job followed to its end (every 2 s, at most its ttl and limit)
  async function follow(key, id, k, hs) {
    const A = ACT[k], t0 = Date.now(), gen = S.gen;
    for (;;) {
      await new Promise(r => setTimeout(r, 2000));
      if (!live(gen) || !S.pend.has(key)) return;
      // (asked only while the page is shown, as the reads are; its end is read once it is shown again)
      if (document.visibilityState === 'hidden') { if (Date.now() - t0 > 200000) { S.pend.delete(key); return; } continue; }
      let rec = null;
      try { const g = await call('/api/bench/jobs/' + encodeURIComponent(id)); if (g.ok) rec = await jsonOf(g); } catch (e) { if (e.status === 401) return; }
      if (!live(gen)) return;
      if (rec && ['done', 'failed', 'cancelled', 'expired'].includes(rec.state)) {
        S.pend.delete(key);
        if (rec.state === 'done') {
          note(key, A.label + ': done' + (k === 'off' ? ': bench mode is off' : k === 'renew' && rec.result && rec.result.steps && rec.result.steps[0] && rec.result.steps[0].out ? ': now ends at ' + hhmm(rec.result.steps[0].out.until) : k === 'pf' ? ': the settings are below' : '') + '.');
          if (k === 'shot') await fetchShot(hs, id, rec.ended, gen).catch(() => false);
          if (k === 'pf') { S.pfAt = 0; readPf(); }
        } else note(key, A.label + ': ' + rec.state + (rec.why ? ' (' + String(rec.why).slice(0, 160) + ')' : ''), true);
        draw();
        return;
      }
      if (Date.now() - t0 > 200000) { S.pend.delete(key); note(key, A.label + ': no end heard (job ' + id + ')', true); draw(); return; }
    }
  }
  function note(key, text, bad) { S.said.set(key, { text, bad: !!bad, at: Date.now() }); draw(); }

  // ---- drawing: a card a headset, kept by its key; a headset no longer listed stays greyed with when it was last heard
  function draw() {
    const d = S.data;
    if (!d) return;
    const now = +d.now || Date.now(), M = models(d), main = $('cards'), lag = lagOf();
    for (const [k, m] of M) S.seen.set(k, { m, at: now, gone: false });
    for (const [k, v] of S.seen) if (!M.has(k)) v.gone = true;
    const n = M.size;
    if (S.failAt > S.okAt) { /* (the failed read's own line stays) */ }
    else if (!n && S.restarted) say('The relay restarted: waiting for the headsets (they ask again within a minute or so).');
    else if (!n) say('No bench headset heard from in the last ten minutes.');
    else { S.restarted = false; say(n + (n === 1 ? ' headset' : ' headsets') + ', read at ' + new Date(S.okAt || Date.now()).toLocaleTimeString('en-GB') + '.'); }
    const keys = [...S.seen.keys()].sort((x, y) => (S.seen.get(x).gone - S.seen.get(y).gone) || x.localeCompare(y));
    const want = new Set(keys);
    for (const [k, c] of S.cards) if (!want.has(k)) { c.remove(); S.cards.delete(k); }
    keys.forEach((k, i) => {
      let c = S.cards.get(k);
      if (!c) { c = el('section', 'card'); c.dataset.key = k; S.cards.set(k, c); }
      if (main.children[i] !== c) main.insertBefore(c, main.children[i] || null);
      fill(c, S.seen.get(k), now, lag);
    });
  }
  function fill(c, v, now, lag) {
    const m = v.m, f = facts(m, now, lag), a = m.helper, p = m.page, R = (p && p.report) || {};
    c.classList.toggle('gone', v.gone);
    c.classList.toggle('stale', !v.gone && lag > SEEN_OK);
    c.textContent = '';
    const h = el('h2', '', (a && a.name) || f.hs || m.key);
    if (f.hs && a && a.name) h.append(el('span', 'id', f.hs));
    c.append(h);
    const chips = el('div', 'chips');
    if (f.model) chips.append(el('span', 'chip', f.model));
    if (f.q2) chips.append(el('span', 'chip', 'Quest 2: not officially supported'));
    if (f.own) chips.append(el('span', 'chip own', 'The owner\'s headset'));
    if (p && p.phase !== 'off' && p.phase !== 'held') chips.append(el('span', 'chip on', 'Bench mode'));
    if (v.gone) chips.append(el('span', 'chip', 'not heard since ' + hhmm(v.at)));
    c.append(chips);
    const dl = el('dl');
    for (const x of f.F) {
      dl.append(el('dt', '', x.k));
      const dd = el('dd', x.warn ? 'warn' : x.faint ? 'faint' : '');
      dd.append(el('span', 'v', x.v));
      if (x.src) dd.append(el('small', 'src', x.src));
      dl.append(dd);
    }
    c.append(dl);
    const shot = f.hs && S.shots.get(f.hs);
    if (shot) {
      const b = el('button', 'shot'); b.type = 'button'; b.setAttribute('aria-label', 'Screenshot of ' + ((a && a.name) || f.hs) + ' at ' + hhmm(shot.at) + ': show it large');
      const img = el('img'); img.src = shot.url; img.alt = 'Screenshot of ' + ((a && a.name) || f.hs) + ', ' + hhmm(shot.at);
      b.append(img); b.onclick = () => big(shot.url, ((a && a.name) || f.hs) + ', ' + hhmm(shot.at));
      c.append(b, el('p', 'note', 'Screenshot at ' + hhmm(shot.at) + ' (it may show the room).'));
    }
    if (f.pf) {
      const keys = ['dnd', 'timeout', 'saver', 'camera', 'guardian'], names = { dnd: 'Do Not Disturb', timeout: 'screen timeout', saver: 'battery saver', camera: 'camera', guardian: 'guardian' };
      const parts = keys.filter(k => f.pf[k] && f.pf[k].say).map(k => names[k] + ' ' + f.pf[k].say);
      if (parts.length) c.append(el('p', 'note', 'The day\'s settings, checked at ' + hhmm(f.pf.at) + ': ' + parts.join(', ') + '.'));
    }
    if (v.gone) return;
    // the buttons: a helper's step only with its page's id and seen within 30 s; a page's only while it asks for jobs
    const acts = el('div', 'acts'), pend = S.pend.get(m.key);
    const helperOk = !!(a && a.hs !== 'adb' && f.aAge <= SEEN_OK && f.hs);
    const pageOn = !!(p && f.pAge <= SEEN_OK && p.phase !== 'off' && p.phase !== 'held');
    const stale = R.served && R.servedShell && R.shell && R.shell.id && R.servedShell !== R.shell.id;
    // (the relay takes one overview job every 10 s a headset: the buttons wait that long after the last one asked)
    const gapLeft = f.hs && S.asked.has(f.hs) ? GAP - (Date.now() - S.asked.get(f.hs)) : 0;
    const why = lag > SEEN_OK ? 'the relay has not answered for ' + ago(lag) : f.jobOn ? 'a job runs on this headset' : pend ? 'waiting for the last one' : gapLeft > 0 ? 'one overview job every 10 s for a headset: ready again in ' + Math.ceil(gapLeft / 1000) + ' s' : '';
    if (gapLeft > 0 && !pend && !S.gapT) S.gapT = setTimeout(() => { S.gapT = 0; draw(); }, gapLeft + 50);
    const btn = (k, ok, off) => {
      const A = ACT[k], b = el('button', 'btn' + (A.danger ? ' danger' : k === 'on' ? ' main' : ''), A.label);
      b.type = 'button'; b.dataset.act = k;
      b.disabled = !ok || !!why;
      b.title = why || off || '';
      b.onclick = () => { touch(); act(k, m, f); };
      acts.append(b);
    };
    const hOff = a && a.hs === 'adb' ? 'its helper has not read the page\'s id yet' : 'the helper was not heard from in the last 30 s';
    if (a) btn('shot', helperOk, hOff);
    if (a && (!p || p.phase === 'off')) btn('on', helperOk, hOff);
    if (p && p.phase !== 'off') { btn('renew', pageOn, 'the page does not ask for jobs now'); btn('off', pageOn, 'the page does not ask for jobs now'); }
    if (a) btn('pf', helperOk, hOff);
    if (p && stale) btn('reload', pageOn, 'the page does not ask for jobs now');
    if (acts.children.length) c.append(acts);
    // (HO fix 2, SPEC 41.5: a helper that keeps the bench page closed since Bench mode off from the overview opens nothing by
    // itself; asking as adb, nothing from here reaches it: the page is opened on the computer the helper runs on. HO fix round:
    // only with no page listed; beside a listed page it reads the page's id within a few seconds, and the hold follows that id)
    if (a && a.hs === 'adb') c.append(el('p', 'note', f.held && !p ? 'Its helper keeps the bench page closed since Bench mode off from the overview, and it has not read the page\'s id, so nothing from here reaches it. ' +
      'To open the page, on the computer its helper runs on: node tools/bench/adb/adb.mjs open --serial <its address> (fleet list shows the address); the helper then reads the page\'s id and the hold ends.'
      : 'Its helper has not read the page\'s id yet: no screenshot or bench mode from here until it has.'));
    if (p && p.phase === 'held') c.append(el('p', 'note', 'Held: the page asks for nothing' + (/password/.test(p.why || '') ? ' until the relay\'s password is entered in the headset' : '') + '.'));
    const s = S.said.get(m.key);
    if (s && Date.now() - s.at < 10 * 60 * 1000) c.append(el('p', 'note' + (s.bad ? ' bad' : ''), s.text));
  }
  function big(url, cap) {
    $('bigImg').src = url; $('bigImg').alt = 'Screenshot of ' + cap; $('bigCap').textContent = cap;
    $('big').hidden = false; setTimeout(() => $('bigClose').focus(), 0);
  }

  // ---- the page's start
  function page() {
    $('pw').addEventListener('submit', e => {
      e.preventDefault();
      const t = $('pwIn').value;
      $('pwIn').value = '';
      if (!t) { say('Type the relay\'s password first.', true); return; }
      signIn(t, $('pwKeep').checked);
    });
    $('pwKept').onclick = () => { const t = kept(); if (t) signIn(t, false); };
    $('forget').onclick = () => { keep(''); signOut('The password is forgotten on this device and in this tab.'); $('forget').hidden = true; $('pwKept').hidden = true; };
    $('bigClose').onclick = () => { $('big').hidden = true; $('bigImg').removeAttribute('src'); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('big').hidden) $('bigClose').click(); });
    // (idle: no touch, click, key or scroll for 30 minutes signs the tab out, as a tablet left on a table should be)
    for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) document.addEventListener(ev, touch, { passive: true, capture: true });
    setInterval(() => { if (idle()) signOut('Signed out after 30 idle minutes.'); }, 15000);
    // (a tab shown again after a long sleep is signed out before it reads anything)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || !S.token) return; if (idle()) signOut('Signed out after 30 idle minutes.'); else if (!S.nobench) start(); });
    // (a reload: the tab's last touch read back, so a reload does not start the idle half hour afresh)
    const tab = ss.get(KEY), last = +ss.get(IN) || 0;
    if (tab && last && Date.now() - last > IDLE) { S.token = tab; signOut('Signed out after 30 idle minutes.'); return; }
    const t = tab || (ss.get(OUT) ? '' : kept());
    if (t) signIn(t, false); else askPassword();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', page); else page();
})();
