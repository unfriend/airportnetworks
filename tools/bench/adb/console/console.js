// The event's console page (fleet console, EV, tools/bench/SPEC.md 42.5): the state read every 2 s while the page is shown, a
// row a headset, every action asked first. What the server sends (page titles from other sites among it) only ever goes in as
// text (textContent), never as markup.
'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const TYPED = '\u0000typed';
  const WHAT = { open: 'Open', enter: 'Enter AR', shot: 'Screenshot', mirror: 'Mirror', reload: 'Reload', reopen: 'Reopen', bench: 'Bench page' };
  // (this window's own id, so a busy row says whether this window or another started it)
  const BY = (() => {
    let b = sessionStorage.getItem('fleetBy');
    if (!/^[a-z]{8}$/.test(b || '')) { b = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => String.fromCharCode(97 + (x % 26))).join(''); sessionStorage.setItem('fleetBy', b); }
    return b;
  })();
  let S = null, up = true, timer = 0, noteAt = 0, msgT = 0, presetsSig = '', shotsSig = '', logSig = '', told = null;
  const sel = new Set(), R = new Map();
  const hms = (t) => new Date(t).toTimeString().slice(0, 8);
  // (a time today as hh:mm, another day's with its day)
  const since = (t) => { const d = new Date(t); return d.toDateString() === new Date().toDateString() ? hms(t).slice(0, 5) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ' ' + hms(t).slice(0, 5); };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const note = (m) => { $('state').textContent = m; noteAt = Date.now(); };
  // (EV review: a refusal or a failure in red beside the bars, kept 8 s, not in the small grey line at the top)
  const msg = (m) => { clearTimeout(msgT); $('msg').textContent = m; $('msg').hidden = !m; if (m) msgT = setTimeout(() => { $('msg').hidden = true; }, 8000); };
  async function post(p, body) {
    const r = await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ sure: true, by: BY }, body)) });
    let j = null;
    try { j = await r.json(); } catch { j = null; }
    return { status: r.status, j };
  }
  async function poll() {
    clearTimeout(timer);
    if (document.visibilityState === 'visible') {
      try {
        const r = await fetch('api/state', { cache: 'no-store' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        S = await r.json(); up = true;
      } catch { up = false; }
      render();
    }
    timer = setTimeout(poll, 2000);
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') poll(); });

  // ---------- the dialog ----------
  let answer = null;
  function ask(title, text, mark, yes, { name = null } = {}) {
    $('askTitle').textContent = title; $('askText').textContent = text;
    $('askMark').textContent = mark || ''; $('askMark').hidden = !mark;
    $('askNameL').hidden = name == null; $('askName').value = name || '';
    $('askYes').textContent = yes;
    $('ask').hidden = false;
    (name != null ? $('askName') : $('askNo')).focus();
    return new Promise((res) => { answer = res; });
  }
  const close = (v) => { $('ask').hidden = true; const a = answer; answer = null; if (a) a(v); };
  $('askYes').addEventListener('click', () => close($('askNameL').hidden ? true : $('askName').value.trim()));
  $('askNo').addEventListener('click', () => close(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('ask').hidden) close(false); });

  // ---------- actions ----------
  const rowOf = (n) => (S ? S.rows.find((r) => r.name === n) : null);
  function chosenUrl() {
    const v = $('preset').value === TYPED ? $('typed').value.trim() : $('preset').value;
    if (!/^https?:\/\/\S+$/.test(v)) { msg('Choose a preset, or type an address beginning https://'); ($('preset').value === TYPED ? $('typed') : $('preset')).focus(); return ''; }
    return v;
  }
  async function act(what, names) {
    if (!up) return;
    if (!names.length) { msg('Tick a headset first, or use a row\'s own buttons.'); return; }
    const b = { what, names }, many = names.length > 1, them = many ? 'them' : 'it';
    if (what === 'open') { b.url = chosenUrl(); if (!b.url) return; b.ar = $('inar').checked; }
    const pr = $('press').value.trim();
    if (pr && (what === 'enter' || (what === 'open' && b.ar))) b.press = pr;
    const list = names.join(', ') + (many ? ' (' + names.length + ' headsets)' : '');
    const pressing = b.press ? ', pressing the button "' + b.press + '"' : '';
    const T = {
      open: ['Open on ' + list + '?', 'Open ' + b.url + ' on ' + list + (b.ar ? ', in AR' + pressing : '') + '? Whoever wears ' + them + ' loses what they see now.'],
      enter: ['Start AR on ' + list + '?', 'Press the AR button on the page ' + list + (many ? ' show' : ' shows') + ' now' + pressing + '? Whoever wears ' + them + ' goes into AR.'],
      shot: ['Screenshot of ' + list + '?', 'Take a picture of what ' + (many ? 'their wearers see' : 'its wearer sees') + '? It may show the room; it is kept in this console only (Clear removes it).'],
      mirror: ['Mirror ' + list + '?', 'Show what ' + names[0] + "'s wearer sees in a window on this computer (scrcpy)? It costs the headset some frame time; keep the window to the team."],
      reload: ['Reload on ' + list + '?', 'Reload the page ' + list + (many ? ' show' : ' shows') + '? Whoever wears ' + them + ' loses what they see for a moment (a story starts again).'],
      reopen: ['Reopen on ' + list + '?', 'Close Quest Browser on ' + list + ' and open ' + (many ? 'each one\'s' : 'its') + ' page again: ' + names.map(reopenWords).join('; ') + '? Whoever wears ' + them + ' loses what they see for 10 to 30 seconds.'],
      bench: ['Back to the bench: ' + list + '?', 'Open the bench page on ' + list + ' and end the hold from this computer (the bench helper takes ' + them + ' back)? Whoever wears ' + them + ' loses what they see.'],
    }[what];
    const own = names.filter((n) => (rowOf(n) || {}).owner);
    // (EV look, hold-lock hold-1: a bench helper from before these tools, which knows no hold set from here, said in the question)
    const old = ['open', 'enter', 'reopen'].includes(what) && S && S.helpers && S.helpers.length ? ' ' + S.helpers.join(' ') : '';
    const mark = (own.length ? own.join(', ') + (own.length > 1 ? " are the owner's headsets." : " is the owner's headset.") : '') + old;
    if (!(await ask(T[0], T[1], mark, WHAT[what]))) { note('Cancelled: nothing was done.'); return; }
    let r;
    try { r = await post('api/act', b); } catch { msg('Not started: the console does not answer.'); return; }
    if (r.status === 409 && r.j) msg('Not started: ' + r.j.busy.map((x) => x.name + ' runs ' + x.what + ' (' + (x.by === BY ? 'from this window' : 'from another window') + ')').join('; ') + '. Nothing was done.');
    else if (r.status !== 202) msg('Not started: ' + ((r.j && r.j.error) || 'the console answered ' + r.status).replace(/\.$/, '') + '.');
    else { msg(''); note(WHAT[what] + ' started on ' + list + ': its lines are under What was done.'); poll(); }
  }
  // (Reopen per headset, as the console will do it: the bench page as such, in AR only when the row shows AR)
  function reopenWords(n) {
    const r = rowOf(n) || {}, u = r.page && /^https?:/.test(r.page.url) ? r.page.url : '';
    // (EV look, hold-lock hold-3: the bench page told by its own word, the bench phase the row reads, else by its address)
    const bench = !!r.bench || /#(.*&)?bench=on(&|$)/.test(u);
    return n + ' ' + (!u ? 'the last address opened (no page now)' : bench ? 'the bench page again' : r.xr === 'ar' ? r.page.short + ', in AR (it is in AR now)' : r.page.short + ', not in AR (it is not seen in AR now)');
  }
  const ticked = () => (S ? S.rows.map((r) => r.name).filter((n) => sel.has(n)) : []);
  document.querySelectorAll('[data-sel]').forEach((bt) => bt.addEventListener('click', () => act(bt.dataset.act, ticked())));
  // (EV look, owners-day ow-7: All ticks every headset but the owner's, said; the owner's is ticked by hand)
  $('all').addEventListener('change', () => {
    if (!S) return;
    for (const r of S.rows) { if ($('all').checked && !r.owner) sel.add(r.name); else sel.delete(r.name); }
    const own = S.rows.filter((r) => r.owner).map((r) => r.name);
    if ($('all').checked && own.length) note(own.join(', ') + (own.length > 1 ? " are the owner's: left out" : " is the owner's: left out") + ' (tick it by hand to include it).');
    render();
  });
  $('preset').addEventListener('change', () => { $('typed').hidden = $('preset').value !== TYPED; if (!$('typed').hidden) $('typed').focus(); });
  $('pause').addEventListener('click', async () => { if (!S) return; try { await post('api/pause', { paused: !S.paused }); } catch {} poll(); });
  $('save').addEventListener('click', async () => {
    const url = chosenUrl();
    if (!url) return;
    const name = await ask('Save as preset', 'Keep ' + url + ' in the list under a name (in console.json on this computer).', '', 'Save', { name: '' });
    if (!name) { note('Not saved.'); return; }
    const r = await post('api/presets', { name, url }).catch(() => ({ status: 0, j: null }));
    if (r.status !== 200) { note('Not saved: ' + ((r.j && r.j.error) || 'the console does not answer') + '.'); return; }
    note('Saved: ' + name + '.');
    S.presets = r.j.presets; presetsSig = ''; render(); $('preset').value = url; $('typed').hidden = true;
  });

  // ---------- the table ----------
  // (EV review: one name for each action, a title saying what it does; the less used three behind More, so a row stays one line)
  const TITLE = { open: 'Open the address chosen above on this headset (in AR when ticked)', enter: 'Press the AR button on the page it shows now',
    shot: 'A picture of what it shows (it may show the room)', mirror: 'Its eye in a window on this computer (scrcpy)', reload: 'Reload the page it shows (a story starts again)',
    reopen: 'Close Quest Browser and open its page again (in AR only if it is in AR now)', bench: 'Open the bench page and end the hold from this computer' };
  const BTNS = [['open', 'Open'], ['enter', 'Enter AR'], ['shot', 'Screenshot'], ['mirror', 'Mirror']], MORE = [['reload', 'Reload'], ['reopen', 'Reopen'], ['bench', 'Bench page']];
  for (const bt of document.querySelectorAll('[data-sel]')) bt.title = TITLE[bt.dataset.act] || '';
  function rowEls(name) {
    let x = R.get(name);
    if (x) return x;
    const tr = el('tr'), c = {};
    tr.dataset.name = name;
    // (not 'tick': headsets.css's .tick is a flex label, which would take the cell out of the table's layout)
    for (const k of ['pick', 'name', 'bat', 'awake', 'page', 'xr', 'room', 'heat', 'held', 'seen', 'do']) { c[k] = el('td', k); tr.append(c[k]); }
    const cb = el('input'); cb.type = 'checkbox'; cb.setAttribute('aria-label', 'Tick ' + name);
    cb.addEventListener('change', () => { if (cb.checked) sel.add(name); else sel.delete(name); render(); });
    c.pick.append(cb); c.cb = cb;
    const acts = el('div', 'acts'), more = el('details', 'more'), sum = el('summary', 'btn quiet', 'More'), inner = el('div', 'acts');
    more.append(sum, inner);
    c.do.append(acts);
    const mk = (box) => ([w, t]) => { const bt = el('button', 'btn' + (w === 'bench' ? ' quiet' : ''), t); bt.type = 'button'; bt.dataset.act = w; bt.title = TITLE[w]; bt.addEventListener('click', () => act(w, [name])); box.append(bt); return bt; };
    c.btns = BTNS.map(mk(acts));
    acts.append(more);
    c.btns = c.btns.concat(MORE.map(mk(inner)));
    c.busy = el('span', 'note'); c.do.append(c.busy);
    x = { tr, c }; R.set(name, x);
    return x;
  }
  const put = (td, main, sub, cls) => { td.replaceChildren(); const m = el('span', cls || '', main); td.append(m); if (sub) td.append(el('span', 'sub', sub)); };
  function render() {
    const hl = up && S && S.helpers ? S.helpers : [];
    $('banner').hidden = up && !hl.length;
    $('banner').textContent = !up ? 'The console does not answer (stopped, or this computer asleep): the buttons are off until it answers again.' : hl.join(' ');
    for (const b of document.querySelectorAll('.btn')) if (!b.closest('#ask')) b.disabled = !up;
    if (!S) return;
    if (Date.now() - noteAt > 8000) $('state').textContent = (S.paused ? 'Reading is paused.' : 'Read every ' + S.every + ' s.') + ' Last answer ' + hms(S.now) + '.';
    $('pause').textContent = S.paused ? 'Read again' : 'Pause reading';
    // the presets (built once per change: the choice made stays)
    const ps = JSON.stringify(S.presets);
    if (ps !== presetsSig) {
      presetsSig = ps;
      const keep = $('preset').value;
      $('preset').replaceChildren(...S.presets.map((p) => { const o = el('option', '', p.name + ' (' + p.url.replace(/^https?:\/\//, '').slice(0, 40) + ')'); o.value = p.url; return o; }),
        Object.assign(el('option', '', 'Type an address'), { value: TYPED }));
      $('preset').value = keep || S.last || S.site;
      if (!$('preset').value) $('preset').selectedIndex = 0;
      $('typed').hidden = $('preset').value !== TYPED;
    }
    // the rows
    const names = new Set(S.rows.map((r) => r.name));
    for (const [n, x] of R) if (!names.has(n)) { x.tr.remove(); R.delete(n); sel.delete(n); }
    const tb = $('rows');
    for (const r of S.rows) {
      const { tr, c } = rowEls(r.name);
      if (tr.parentNode !== tb) tb.append(tr);
      c.cb.checked = sel.has(r.name);
      const gone = !r.reached;
      put(c.name, r.name, [r.model, r.owner ? "the owner's" : '', r.reached === 'wifi' ? 'Wi-Fi' : r.reached === 'cable' ? 'on the cable' : ''].filter(Boolean).join(', '));
      c.name.firstChild.style.fontWeight = '700';
      const b = r.battery;
      put(c.bat, b ? b.level + ' %' : '', b ? (b.charging ? 'charging' : '') : '', b ? (b.level < 20 ? 'bad' : b.level < 40 ? 'warn' : '') : '');
      put(c.awake, r.awake, r.front ? 'in front: ' + r.front : '', r.awake === 'asleep' ? 'warn' : '');
      // (EV review: a headset not reached shows nothing it read before, NOT REACHED in red where its page was, and why)
      if (gone) put(c.page, 'NOT REACHED', r.why || '', 'bad');
      else put(c.page, r.page ? r.page.short : r.pageWhy || '', r.page ? [r.page.title, r.page.tabs > 1 ? r.page.tabs + ' tabs' : ''].filter(Boolean).join(' · ') : '');
      // (AR: green only when seen and shown; hidden or asleep in amber; '?' is none seen, watched since the console hooked it)
      const arSub = r.xr === '?' ? 'watched since ' + since(r.xrSince || S.now) + ': a session started before then would not show' : r.xr === 'ar' && r.xrHidden ? 'hidden: it thinks nobody wears it' : r.xr === 'ar' && r.awake === 'asleep' ? 'but asleep' : r.xrClaim ? 'as the page says: Screenshot to be sure' : '';
      put(c.xr, r.xr === 'ar' ? 'AR' : r.xr === 'vr' ? 'VR' : r.page ? 'none' : '', arSub, r.xr === 'ar' ? (arSub && !r.xrClaim ? 'warn' : 'good') : r.xr === 'vr' ? 'warn' : '');
      put(c.room, r.room, r.lined ? 'lined up: ' + r.lined : '');
      put(c.heat, r.heat, '', r.hot ? 'warn' : '');
      const old = r.held && S.now - r.held.at > 12 * 3600e3;
      put(c.held, r.held ? (r.held.by === 'laptop' ? 'from this computer' : 'bench mode off') : '', r.held ? 'since ' + since(r.held.at) + (old ? ' (over 12 hours)' : '') : '', old ? 'warn' : '');
      const stale = gone || !r.seen || S.now - r.seen > 30000;
      put(c.seen, gone ? (r.seen ? 'last ' + hms(r.seen) : 'never') : r.seen ? hms(r.seen) : 'not yet', '', gone ? 'bad' : '');
      tr.classList.toggle('stale', stale);
      tr.classList.toggle('busy', !!r.busy);
      c.busy.textContent = r.busy ? 'runs: ' + r.busy.what + ' (' + (r.busy.by === BY ? 'this window' : 'another window') + ')' : '';
      for (const bt of c.btns) bt.disabled = !up || !!r.busy;
    }
    const n = ticked().length;
    $('selN').textContent = n ? n + ' ticked: ' + ticked().join(', ') : 'None ticked';
    $('all').checked = n > 0 && S.rows.every((r) => r.owner || sel.has(r.name));
    // (EV review: the bar's buttons off while nothing is ticked)
    for (const bt of document.querySelectorAll('[data-sel]')) { bt.disabled = !up || !n; bt.title = n ? TITLE[bt.dataset.act] || '' : 'Tick a headset first'; }
    // the screenshots
    const ss = JSON.stringify(S.rows.filter((r) => r.shot).map((r) => [r.name, r.shot.at]));
    if (ss !== shotsSig) {
      shotsSig = ss;
      $('shots').replaceChildren(...S.rows.filter((r) => r.shot).map((r) => {
        const f = el('figure'), img = el('img');
        img.src = 'api/shot/' + encodeURIComponent(r.name) + '?at=' + r.shot.at; img.alt = 'What ' + r.name + ' showed at ' + hms(r.shot.at);
        const cap = el('figcaption'), bt = el('button', 'btn quiet', 'Clear');
        bt.type = 'button';
        bt.addEventListener('click', async () => { try { await post('api/clearshot', { name: r.name }); } catch {} poll(); });
        cap.append(el('span', '', r.name + ' at ' + hms(r.shot.at) + ' (may show the room)'), bt);
        f.append(img, cap);
        return f;
      }));
    }
    // the log: done, or FAILED on the headsets that did not do it (EV review: never 'done' for a failure)
    const ls = JSON.stringify(S.log.map((e) => [e.id, e.lines.length, e.done, e.failed]));
    if (ls !== logSig) {
      logSig = ls;
      $('log').replaceChildren(...S.log.map((e) => {
        const li = el('li'), f = e.failed || [];
        li.append(el('b', '', hms(e.at) + ' ' + e.what + ' on ' + e.names.join(', ')), el('span', '', ' (' + (e.by === BY ? 'this window' : 'another window') + (e.done ? '' : ', running') + ')'));
        if (e.done) li.append(el('span', f.length ? 'res bad' : 'res', f.length ? ' FAILED on ' + f.join(', ') + (f.length < e.names.length ? '; done on the others' : '') : ' done'));
        li.append(el('span', 'lines', e.lines.join('\n')));
        return li;
      }));
    }
    // (this window's action that failed, said in red once it ends; those that ended before the page loaded left alone)
    if (!told) told = new Set(S.log.filter((e) => e.done).map((e) => e.id));
    for (const e of S.log) {
      if (!e.done || told.has(e.id)) continue;
      told.add(e.id);
      const f = e.failed || [];
      if (e.by === BY && f.length) {
        const why = (e.lines.filter((l) => l.startsWith(f[0] + ': ')).pop() || '').slice(f[0].length + 2);
        msg(e.what + ' FAILED on ' + f.join(', ') + (why ? ': ' + why : '') + ' (more under What was done).');
      }
    }
  }
  poll();
})();
