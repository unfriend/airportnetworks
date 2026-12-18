// The event's console page (fleet console, EV, tools/bench/SPEC.md 42.5): the state read every 2 s while the page is shown, a
// row a headset, every action asked first. What the server sends (page titles from other sites among it) only ever goes in as
// text (textContent), never as markup.
'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const TYPED = '\u0000typed';
  const WHAT = { open: 'Open', enter: 'Enter AR', shot: 'Screenshot', mirror: 'Mirror', reload: 'Reload', reopen: 'Reopen', bench: 'Bench page', password: 'Relay password', endday: 'End of day' };
  // (SPEC 42.15: the passwords file's labels in words, for its line; never a value, which the page is never sent)
  const PWW = { wifi: "the Wi-Fi's name", 'wifi-password': "the Wi-Fi's password", 'wifi-security': "the Wi-Fi's security", 'relay-password': "the relay's password", relay: "the relay's address" };
  // (this window's own id, so a busy row says whether this window or another started it)
  const BY = (() => {
    let b = sessionStorage.getItem('fleetBy');
    if (!/^[a-z]{8}$/.test(b || '')) { b = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => String.fromCharCode(97 + (x % 26))).join(''); sessionStorage.setItem('fleetBy', b); }
    return b;
  })();
  let S = null, up = true, timer = 0, presetsSig = '', shotsSig = '', logSig = '', told = null, shotWant = null, mine = null;
  const sel = new Set(), R = new Map();
  const hms = (t) => new Date(t).toTimeString().slice(0, 8);
  // (a time today as hh:mm, another day's with its day)
  const since = (t) => { const d = new Date(t); return d.toDateString() === new Date().toDateString() ? hms(t).slice(0, 5) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ' ' + hms(t).slice(0, 5); };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  // (EV look, point 5: the last action's word with its time, so it is never taken for the answer to a later click; the
  // reading's own state has a place of its own beside the heading)
  const note = (m) => { $('state').textContent = m ? hms(Date.now()).slice(0, 5) + ' ' + m : ''; $('state').classList.remove('bad'); };
  // (EV review, EV look point 7: a refusal or a failure in red under the bars, which stay at the top; kept until the next action
  // or Dismiss, so one who looked away still sees it)
  const msg = (m) => { $('msg').textContent = m; $('msg').hidden = !m; $('msgBox').hidden = !m; };
  $('msgX').addEventListener('click', () => msg(''));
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
  // (pw: the relay's password field shown, its answer { pw } or false. EV review of fleet password: the field made here as the
  // dialog opens and taken out of the page as it closes, whatever the answer, with no name field beside it and autocomplete
  // new-password (plus the password managers' own ignore marks), so a browser neither fills it nor offers to save it; whether
  // every browser keeps to that is the browser's: untested on the owner's laptop)
  const pwGone = () => { const f = $('askPw'); if (f) { f.value = ''; f.remove(); } };
  function ask(title, text, mark, yes, { name = null, pw = false } = {}) {
    $('askTitle').textContent = title; $('askText').textContent = text;
    $('askMark').textContent = mark || ''; $('askMark').hidden = !mark;
    $('askNameL').hidden = name == null || pw; $('askName').value = pw ? '' : name || '';
    pwGone();
    if (pw) {
      const f = document.createElement('input');
      f.id = 'askPw'; f.type = 'password'; f.maxLength = 512; f.spellcheck = false; f.autocomplete = 'new-password';
      f.setAttribute('autocapitalize', 'off'); f.setAttribute('data-lpignore', 'true'); f.setAttribute('data-1p-ignore', ''); f.setAttribute('data-bwignore', '');
      f.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('askYes').click(); } });
      $('askPwL').append(f);
    }
    $('askPwL').hidden = !pw;
    // (EV, SPEC 42.13: the passwords file's relay-password, held by the console since it started: a button that sends none)
    const fb = $('askFile'), useFile = !!(pw && S && S.pwFile);
    fb.hidden = !useFile;
    fb.textContent = useFile ? 'Use the password from ' + S.pwFileName : '';
    fb.title = useFile ? 'The relay-password in ' + S.pwFile + ', read by the console as it started: this page sends none and never holds it' : '';
    $('askYes').textContent = yes;
    $('ask').hidden = false;
    (pw ? (useFile ? fb : $('askPw')) : name != null ? $('askName') : $('askNo')).focus();
    return new Promise((res) => { answer = res; });
  }
  const close = (v) => { pwGone(); $('askPwL').hidden = true; $('askFile').hidden = true; $('ask').hidden = true; const a = answer; answer = null; if (a) a(v); };
  $('askFile').addEventListener('click', () => close({ file: true }));
  $('askYes').addEventListener('click', () => {
    const f = $('askPw');
    if (f && !$('askPwL').hidden) { const v = f.value; if (!v.trim()) { f.focus(); return; } close({ pw: v }); return; }
    close($('askNameL').hidden ? true : $('askName').value.trim());
  });
  $('askNo').addEventListener('click', () => close(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('ask').hidden) close(false); });

  // ---------- actions ----------
  const rowOf = (n) => (S ? S.rows.find((r) => r.name === n) : null);
  function chosenUrl() {
    const v = $('preset').value === TYPED ? $('typed').value.trim() : $('preset').value;
    // (EV look, point 11: the words say what is taken, http too)
    if (!/^https?:\/\/\S+$/.test(v)) { msg('Choose a preset, or type a whole address (https://... or http://...).'); ($('preset').value === TYPED ? $('typed') : $('preset')).focus(); return ''; }
    return v;
  }
  // (EV rooms: this app's address, the console's list of its sites, at the site's own path; a room offered only there)
  const ourApp = (u) => { try { const x = new URL(u), p = x.origin + x.pathname; return !!S && (S.apps || []).some((a) => p === a || p === a + 'index.html'); } catch { return false; } };
  // (EV review of the second fix round: the bench page's address as the page reads it, any bench word but bench=off, as fleet's
  // isBenchAddr: bench=on, bench=1, a bare bench)
  const benchAt = (u) => { try { const q = new URLSearchParams(new URL(u).hash.slice(1)); return q.has('bench') && q.get('bench') !== 'off'; } catch { return false; } };
  const roomShow = () => {
    const v = $('preset').value === TYPED ? $('typed').value.trim() : $('preset').value;
    $('roomBox').hidden = !ourApp(v) || benchAt(v);
  };
  async function act(what, names) {
    if (!up) return;
    msg('');
    closeMenus();
    if (!names.length) { msg('Tick a headset first, or use a row\'s own buttons.'); return; }
    const b = { what, names }, many = names.length > 1, them = many ? 'them' : 'it';
    // (EV, SPEC 42.11: Relay password, for this app's site chosen in Open, at its own path: its relay takes the password)
    if (what === 'password') {
      const v = chosenUrl(); if (!v) return;
      if (!ourApp(v) || benchAt(v)) { msg('Relay password: choose this app\'s site in Open first (the event site or the test site; not the bench page): its relay is the one the password is for. Nothing was given.'); return; }
      const u = new URL(v); b.url = u.origin + u.pathname;
    }
    if (what === 'open') {
      b.url = chosenUrl(); if (!b.url) return; b.ar = $('inar').checked;
      // (EV rooms: three letters as the app takes them (A to Z, any case), and the defaults only with a room)
      roomShow();
      if (!$('roomBox').hidden) {
        const rm = $('room').value.trim().toUpperCase();
        if (rm && !/^[A-Z]{3}$/.test(rm)) { msg('A room is three letters, A to Z (such as ABC): nothing was opened.'); $('room').focus(); return; }
        if (!rm && $('defaults').checked) { msg('Settings back to the defaults goes with a room: type its three letters, or untick it.'); $('room').focus(); return; }
        if (rm) { b.room = rm; b.defaults = $('defaults').checked; }
      }
    }
    const pr = $('press').value.trim();
    if (pr && (what === 'enter' || (what === 'open' && b.ar && !(ourApp(b.url) && benchAt(b.url))))) b.press = pr;   // (the bench page presses its own Enter)
    const list = names.join(', ') + (many ? ' (' + names.length + ' headsets)' : '');
    const pressing = b.press ? ', pressing the button "' + b.press + '"' : '';
    const toBench = what === 'open' && ourApp(b.url) && benchAt(b.url);
    const T = {
      open: ['Open on ' + list + (b.room ? ', into room ' + b.room : '') + '?', toBench ? 'Open the bench page (' + b.url + ', bench mode on) on ' + list + (b.ar ? ', in AR' : '') + ' and end the hold from this computer (the bench helper takes ' + them + ' back)? Whoever wears ' + them + ' loses what they see now.'
        : 'Open ' + b.url + ' on ' + list + (b.ar ? ', in AR' + pressing : '') +
        (b.room ? ', into room ' + b.room + (b.defaults ? ' (each one\'s settings back to the defaults once, as it joins; a reload later does not do it again)' : '') : '') + '? Whoever wears ' + them + ' loses what they see now.' +
        (b.room ? ' The room must be started already (Start a room beside the Room box, or on one device: Shared, Start a room).' : '')],
      enter: ['Start AR on ' + list + '?', 'Press the AR button on the page ' + list + (many ? ' show' : ' shows') + ' now' + pressing + '? Whoever wears ' + them + ' goes into AR.'],
      shot: ['Screenshot of ' + list + '?', 'Take a picture of what ' + (many ? 'their wearers see' : 'its wearer sees') + '? It may show the room; it is kept in this console only (Clear removes it).'],
      mirror: ['Mirror ' + list + '?', 'Show what ' + names[0] + "'s wearer sees in a window on this computer (scrcpy)? It costs the headset some frame time; keep the window to the team."],
      reload: ['Reload on ' + list + '?', 'Reload the page ' + list + (many ? ' show' : ' shows') + '? Whoever wears ' + them + ' loses what they see for a moment (a story starts again).'],
      reopen: ['Reopen on ' + list + '?', 'Close Quest Browser on ' + list + ' and open ' + (many ? 'each one\'s' : 'its') + ' page again: ' + names.map(reopenWords).join('; ') + '? Whoever wears ' + them + ' loses what they see for 10 to 30 seconds.'],
      bench: ['Back to the bench: ' + list + '?', 'Open the bench page on ' + list + ' and end the hold from this computer (the bench helper takes ' + them + ' back)? Whoever wears ' + them + ' loses what they see.'],
      password: ['Give the relay\'s password to ' + list + '?', 'Type the password of ' + (S && S.pwRelay ? 'the relay ' + S.pwRelay + ' (the console\'s --relay' + (S.pwFile ? ', or the passwords file\'s relay' : '') + ')' : 'the relay that ' + b.url + ' uses (the event site\'s own relay, or the site itself)') +
        (S && S.pwFile ? ', or use the one in ' + S.pwFile + ' (read by the console as it started; this page never holds it)' : '') + '. It is checked once from this computer first (a wrong one touches no headset), then given to ' + (many ? 'each page in turn' : 'its page') + ' in its Shared dialog: ' + (many ? 'each goes' : 'it goes') + ' to ' + b.url +
        ' in 2D (a headset in AR or in a room is taken out of it), held from this computer. A password ' + (many ? 'a page keeps' : 'it keeps') + ' already is checked on the relay by the page first, and replaced only when the relay refuses it. ' + (many ? 'A refusal on one stops the rest. ' : '') +
        'Over Wi-Fi adb is not encrypted: the password crosses this network in the clear (on the cable is safer: fleet setup --relay-password). This page, the console and its log keep nothing of it.'],
    }[what];
    const own = names.filter((n) => (rowOf(n) || {}).owner);
    // (EV look, hold-lock hold-1: a bench helper from before these tools, which knows no hold set from here, said in the question)
    const old = ['open', 'enter', 'reopen'].includes(what) && S && S.helpers && S.helpers.length ? ' ' + S.helpers.join(' ') : '';
    const mark = (own.length ? own.join(', ') + (own.length > 1 ? " are the owner's headsets." : " is the owner's headset.") : '') + old;
    let a = await ask(T[0], T[1], mark, what === 'password' ? 'Give it' : WHAT[what], { pw: what === 'password' });
    if (!a) { note('Cancelled: nothing was done.'); return; }
    let r;
    // (the password only in the post's body, never in b; let go once sent)
    try { r = await post('api/act', what === 'password' ? Object.assign({}, b, a.file ? { fromFile: true } : { pw: a.pw }) : b); } catch { msg('Not started: the console does not answer.'); return; } finally { a = null; }
    if (r.status === 409 && r.j) msg('Not started: ' + r.j.busy.map((x) => x.name + ' runs ' + x.what + ' (' + (x.by === BY ? 'from this window' : 'from another window') + ')').join('; ') + '. Nothing was done.');
    else if (r.status !== 202) msg('Not started: ' + ((r.j && r.j.error) || 'the console answered ' + r.status).replace(/\.$/, '') + '.');
    else {
      msg(''); if (what === 'shot') shotWant = { names: names.slice(), at: Date.now() };
      // (EV review of the second fix round: the line follows the action to its end, done or FAILED with its reason's first words)
      mine = r.j && Number.isInteger(r.j.id) ? { id: r.j.id, what: WHAT[what], list } : null;
      note(WHAT[what] + ' on ' + list + ': running (its lines are under What was done).'); poll();
    }
  }
  // (Reopen per headset, as the console will do it: the bench page as such, in AR only when the row shows AR)
  function reopenWords(n) {
    const r = rowOf(n) || {}, u = r.page && /^https?:/.test(r.page.url) ? r.page.url : '';
    // (EV look, hold-lock hold-3: the bench page told by its own word, the bench phase the row reads, else by its address)
    const bench = !!r.bench || (ourApp(u) && benchAt(u));
    return n + ' ' + (!u ? 'the last address opened (no page now)' : bench ? 'the bench page again' : (r.xr === 'ar' ? r.page.short + ', in AR (it is in AR now)' : r.page.short + ', not in AR (it is not seen in AR now)') +
      (r.roomAsked && ourApp(u) ? ', into room ' + r.roomAsked : ''));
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
  $('preset').addEventListener('change', () => { $('typed').hidden = $('preset').value !== TYPED; if (!$('typed').hidden) $('typed').focus(); roomShow(); });
  $('typed').addEventListener('input', roomShow);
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
  // (SPEC 42.15) Start a room: the console asks the site's relay for a new room (with the passwords file's relay-password, which
  // this page never holds) and its code goes into the Room box; no headset is touched, so nothing is asked first
  $('roomNew').addEventListener('click', async () => {
    if (!up) return;
    msg(''); closeMenus();
    $('roomNew').disabled = true;
    note('Start a room: asking the relay' + (S && S.roomRelay ? ' at ' + S.roomRelay : '') + ' for a new room ...');
    let r;
    try { r = await post('api/room', {}); } catch { msg('Start a room: the console does not answer. Nothing was started.'); return; } finally { $('roomNew').disabled = !up; }
    if (r.status === 200 && r.j && /^[A-Z]{3}$/.test(r.j.code || '')) {
      $('room').value = r.j.code;
      note('Room ' + r.j.code + ' started on the relay at ' + r.j.relay + ': it is in the Room box. Tick the headsets, then Open puts them into it.');
    } else msg('Start a room: ' + ((r.j && r.j.error) || 'the console answered ' + r.status).replace(/\.$/, '') + '.');
    poll();
  });
  // (SPEC 42.15) End of day: the console's two lists, asked first, then as an action of its own
  $('endday').addEventListener('click', async () => {
    if (!up || !S) return;
    msg(''); closeMenus();
    const L = S.endday || { prox: [], bench: [] };
    if (!L.prox.length && !L.bench.length) { msg(S.none ? 'End of day: no headset is named yet, nothing to do.' : "End of day: the only headset named is the owner's, and nothing was opened on it from here: nothing to do."); return; }
    const text = (L.prox.length ? 'Give the proximity override back on ' + L.prox.join(', ') + ' (each sleeps when put down again, as it is set to)' : '') +
      (L.bench.length ? (L.prox.length ? ', then send ' : 'Send ') + L.bench.join(', ') + ' to the bench page, one after another (this computer took ' + (L.bench.length > 1 ? 'them' : 'it') + ' from there; the bench helper takes ' + (L.bench.length > 1 ? 'them' : 'it') + ' back)' : '') +
      '? Whoever wears one loses what they see. At the end the console says what is left by hand (the passwords file among it).';
    const own = (S.rows || []).filter((r) => r.owner).map((r) => r.name);
    const mark = own.length ? own.join(', ') + (own.length > 1 ? " are the owner's: left out" : " is the owner's: left out") + ' unless something was opened on ' + (own.length > 1 ? 'them' : 'it') + ' from here.' : '';
    const a = await ask('End of day?', text, mark, 'End the day');
    if (!a) { note('Cancelled: nothing was done.'); return; }
    let r;
    try { r = await post('api/endday', {}); } catch { msg('Not started: the console does not answer.'); return; }
    if (r.status === 409 && r.j) msg('Not started: ' + r.j.busy.map((x) => x.name + ' runs ' + x.what + ' (' + (x.by === BY ? 'from this window' : 'from another window') + ')').join('; ') + '. Nothing was done.');
    else if (r.status !== 202) msg('Not started: ' + ((r.j && r.j.error) || 'the console answered ' + r.status).replace(/\.$/, '') + '.');
    else { mine = r.j && Number.isInteger(r.j.id) ? { id: r.j.id, what: 'End of day', list: L.prox.concat(L.bench.filter((n) => !L.prox.includes(n))).join(', ') } : null; note('End of day: running (its lines are under What was done).'); poll(); }
  });

  // ---------- the table ----------
  // (EV review: one name for each action, a title saying what it does; the less used three behind More, so a row stays one line)
  const TITLE = { open: 'Open the address chosen above on this headset (in AR when ticked)', enter: 'Press the AR button on the page it shows now',
    shot: 'A picture of what it shows (it may show the room)', mirror: 'Its eye in a window on this computer (scrcpy)', reload: 'Reload the page it shows (a story starts again)',
    reopen: 'Close Quest Browser and open its page again (in AR only if it is in AR now)', bench: 'Open the bench page and end the hold from this computer',
    password: "Give the relay's password to its page, for this app's site chosen in Open (typed here, kept by no one but the headset)" };
  // (EV look, point 3: Mirror, used least, beside Reload, Reopen and Bench page under More, so a row's buttons fit one line at 1280)
  const BTNS = [['open', 'Open'], ['enter', 'Enter AR'], ['shot', 'Screenshot']], MORE = [['mirror', 'Mirror'], ['reload', 'Reload'], ['reopen', 'Reopen'], ['bench', 'Bench page'], ['password', 'Relay password']];
  for (const bt of document.querySelectorAll('[data-sel]')) bt.title = TITLE[bt.dataset.act] || '';
  function rowEls(name) {
    let x = R.get(name);
    if (x) return x;
    const tr = el('tr'), c = {};
    tr.dataset.name = name;
    // (not 'tick': headsets.css's .tick is a flex label, which would take the cell out of the table's layout)
    for (const k of ['pick', 'name', 'bat', 'awake', 'page', 'xr', 'room', 'heat', 'held', 'seen', 'do']) { c[k] = el('td', k); tr.append(c[k]); }
    // (EV look, point 10: the whole cell ticks it, the box bigger)
    const cb = el('input'), lb = el('label'); cb.type = 'checkbox'; cb.setAttribute('aria-label', 'Tick ' + name);
    cb.addEventListener('change', () => { if (cb.checked) sel.add(name); else sel.delete(name); render(); });
    lb.append(cb); c.pick.append(lb); c.cb = cb;
    // (EV look, points 2 and 3: More a menu over the rows below, one open at a time, closed by a press elsewhere)
    const acts = el('div', 'acts'), more = el('details', 'more'), sum = el('summary', 'btn quiet', 'More'), inner = el('div', 'menu');
    more.addEventListener('toggle', () => { if (more.open) for (const d of document.querySelectorAll('td.do details.more[open]')) if (d !== more) d.open = false; });
    more.append(sum, inner);
    c.do.append(acts);
    const mk = (box) => ([w, t]) => { const bt = el('button', 'btn' + (w === 'bench' || w === 'password' ? ' quiet' : ''), t); bt.type = 'button'; bt.dataset.act = w; bt.title = TITLE[w]; bt.addEventListener('click', () => act(w, [name])); box.append(bt); return bt; };
    c.btns = BTNS.map(mk(acts));
    acts.append(more);
    c.btns = c.btns.concat(MORE.map(mk(inner)));
    c.busy = el('span', 'note'); c.do.append(c.busy);
    x = { tr, c }; R.set(name, x);
    return x;
  }
  // (a cell: its word, a line under it, and the whole of both as its tooltip, since a long one is cut with ...)
  const put = (td, main, sub, cls, title) => { td.replaceChildren(); const m = el('span', cls || '', main); td.append(m); if (sub) td.append(el('span', 'sub', sub)); td.title = title || [main, sub].filter(Boolean).join(': '); };
  const closeMenus = () => { for (const d of document.querySelectorAll('td.do details.more[open]')) d.open = false; };
  document.addEventListener('click', (e) => { if (!e.target.closest || !e.target.closest('td.do details.more')) closeMenus(); });
  // (EV look, points 5 and 6: heat in words beside the colour, Android's thermal status said as what it means)
  const HEAT = ['', 'warm', 'may slow down', 'slowing down', 'too hot', 'too hot', 'shutting down'];
  // (EV rooms: the line-up in words, fleet.mjs's luWords lined)
  const PWWAIT = "waits for the relay's password";   // (fleet.mjs's CONN.auth, the room's connection while its relay asks)
  const LINED = { yes: 'lined up', 'lining up': 'lining up', NO: 'NOT lined up', no: 'not lined up', 'no session': 'not in AR yet', elsewhere: 'in another place', 'on its own': 'on its own', '?': 'line-up unknown' };
  const LINEDTIP = { yes: 'Lined up with the room.', 'lining up': 'Lining up now (put it on and look around).', NO: 'NOT lined up: Re-align it, or check it in the headset.', no: 'Not lined up.',
    'no session': 'It lines up once it is in AR.', elsewhere: 'In the room, in another place.', 'on its own': 'In the room on its own: nobody to line up with yet.', '?': 'Its line-up could not be read.' };
  function render() {
    const hl = up && S && S.helpers ? S.helpers : [];
    $('banner').hidden = up && !hl.length;
    $('banner').textContent = !up ? 'The console does not answer (stopped, or this computer asleep): the buttons are off until it answers again.' : hl.join(' ');
    for (const b of document.querySelectorAll('.btn')) if (!b.closest('#ask')) b.disabled = !up;
    if (!S) return;
    $('reading').textContent = (S.paused ? 'Reading is paused.' : 'Read every ' + S.every + ' s.') + ' Last answer ' + hms(S.now) + '.';
    // (SPEC 42.15: the passwords file, by label; a missing relay password said in red, since Start a room and the file's Relay
    // password need it)
    const pw = S.pw, pl = $('pwline');
    pl.hidden = !pw;
    if (pw) {
      const and = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '');
      pl.replaceChildren();
      if (pw.off) pl.textContent = 'Passwords file: not read (the console was started with --no-password-file).';
      else if (pw.bad) pl.append(el('span', 'bad', pw.bad), ' Nothing is taken from it: fix it, then start the console again (the launcher\'s shortcut does).');
      else if (pw.none) pl.append('Passwords file: none at ' + pw.file + '. ', el('span', 'bad', "Without it, Relay password asks for the password and Start a room works only on a relay that wants none."), ' The launcher makes it; restart the console after writing it.');
      else {
        const f = (pw.filled || []).map((k) => PWW[k] || k), m = (pw.missing || []).filter((k) => k !== 'wifi-security' && k !== 'relay');
        pl.append('Passwords file ' + pw.file + ' (read as the console started): ' + (f.length ? and(f) + ' filled' : 'nothing filled') + (pw.legacy ? ' (the old file without labels)' : '') + '.');
        if (m.length) pl.append(' ', el('span', m.includes('relay-password') ? 'bad' : '', 'Not in it: ' + and(m.map((k) => PWW[k] || k)) + '.'));
      }
    }
    $('none').hidden = !S.none;
    $('none').textContent = S.none ? 'No headset is named yet. Plug a headset into this computer with its cable and run fleet setup in a terminal (the launcher offers it when none is named): each one named shows here within 30 s.' : '';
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
      roomShow();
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
      // (EV look, point 5: a word beside each colour)
      const b = r.battery;
      put(c.bat, b ? b.level + ' %' : '', b ? (b.charging ? 'charging' : b.level < 20 ? 'low: charge it' : b.level < 40 ? 'getting low' : '') : '', b ? (b.level < 20 ? 'bad' : b.level < 40 ? 'warn' : '') : '');
      // (EV look, points 4 and 6: the app in front in plain words; another app's own name only in the tooltip, off a shared screen)
      const fr = !r.front || r.front === 'Quest Browser' ? '' : r.front === 'the shell' ? 'the home screen in front' : 'another app in front';
      put(c.awake, r.awake, fr, r.awake === 'asleep' ? 'warn' : '', [r.awake, r.front ? 'in front: ' + r.front : ''].filter(Boolean).join('; '));
      // (EV review: a headset not reached shows nothing it read before, NOT REACHED in red where its page was, and why)
      c.page.classList.toggle('gone', gone);
      if (gone) put(c.page, 'NOT REACHED', r.why || '', 'bad');
      else put(c.page, r.page ? r.page.short : r.pageWhy || '', r.page ? [r.page.title, r.page.tabs > 1 ? r.page.tabs + ' tabs' : ''].filter(Boolean).join(' · ') : '', '', r.page ? [r.page.url, r.page.title].filter(Boolean).join('\n') : r.pageWhy || '');
      // (AR: green only when seen and shown; hidden or asleep in amber; '?' is none seen, watched since the console hooked it;
      // another site's AR is its own word, EV look sec-11)
      const arSub = r.xr === '?' ? 'watched since ' + since(r.xrSince || S.now) : r.xr === 'ar' && r.xrHidden ? 'hidden: not worn?' : r.xr === 'ar' && r.awake === 'asleep' ? 'headset asleep' : r.xrClaim ? 'as the page says' : '';
      const arTip = r.xr === '?' ? 'No AR seen. Watched since ' + since(r.xrSince || S.now) + ': a session started before then would not show.' : r.xr === 'ar' && r.xrHidden ? 'In AR, but hidden: the headset thinks nobody wears it (fleet prox on).' :
        r.xr === 'ar' && r.awake === 'asleep' ? 'In AR, but the headset sleeps: it shows nothing until someone puts it on.' : r.xrClaim ? 'AR on another site is what the page itself says: a Screenshot shows it for sure.' : '';
      put(c.xr, r.xr === 'ar' ? 'AR' : r.xr === 'vr' ? 'VR' : r.page ? 'none' : '', arSub, r.xr === 'ar' ? (arSub && !r.xrClaim ? 'warn' : 'good') : r.xr === 'vr' ? 'warn' : '', arTip);
      // (EV rooms: plainly whether it is in the room asked for (the last Open from here) and lined up there; NOT in red when not)
      const ra = gone ? '' : r.roomAsked;
      if (ra && r.room === ra) {
        const lw = LINED[r.lined] || r.lined || '', ok = r.lined === 'yes' && r.roomConn === 'connected';
        const sub = (r.roomConn && r.roomConn !== 'connected' ? r.roomConn + ', ' : '') + lw;
        put(c.room, ra, sub, ok ? 'good' : /^(NO|LOST)/.test(sub) ? 'bad' : 'warn', 'In room ' + ra + ', as asked (' + (r.roomConn || '?') + '). ' + (LINEDTIP[r.lined] || ''));
      } else if (ra) {
        const why = r.bench ? 'bench mode holds it back' : !r.app ? (r.page ? 'not this app\'s page' : 'no page') : r.room ? 'in ' + r.room : r.roomEnd === 'no room' ? 'no such room' : 'in no room';
        put(c.room, 'NOT in ' + ra, why, 'bad', 'Room ' + ra + ' was asked for, from here: it is not in it (' + (r.roomEnd === 'no room' && !r.room ? 'its relay has no such room' : why) + ').' + (r.roomEnd === 'no room' ? ' A room must be started first, on one device.' : ''));
      } else put(c.room, r.room || '', r.room ? (r.roomConn && r.roomConn !== 'connected' ? r.roomConn + ', ' : '') + (LINED[r.lined] || r.lined || '') : '', r.room && r.lined === 'yes' ? 'good' : '',
        r.room ? 'In room ' + r.room + ' (' + (r.roomConn || '?') + '). ' + (LINEDTIP[r.lined] || '') : '');
      // (EV, SPEC 42.11: a page that waits for the relay's password: where to give it from here, said; nothing done by itself)
      if (!gone && r.roomConn === PWWAIT) { c.room.append(el('span', 'sub', 'More, Relay password gives it from here')); c.room.title += ' Its relay waits for the password: More, Relay password gives it from here (for the site chosen in Open), or type it on the headset (Shared).'; }
      const ht = r.heat, hw = ht && ht.status != null ? HEAT[ht.status] || '' : '';
      // (the headset's own surface estimate where it names one, the hottest chip or board reading in the tooltip; else that hottest)
      const sf = ht && ht.surface != null;
      put(c.heat, ht ? (sf ? ht.surface : ht.c) + ' \u00b0C' + (r.hot && !hw ? ' hot' : '') : '', [sf ? 'surface' : '', ht && ht.cached ? 'cached' : '', hw].filter(Boolean).join(', '), r.hot ? 'warn' : '',
        ht ? (sf ? 'Surface ' + ht.surface + ' \u00b0C (the headset\'s own estimate); hottest ' + (ht.kind || 'reading') + ' ' + ht.c + ' \u00b0C' : ht.c + ' \u00b0C' + (ht.kind ? ' ' + ht.kind : '')) +
          (ht.cached ? ' (a cached reading: the headset listed no current one)' : '') + (ht.status != null ? ', Android thermal status ' + ht.status + (hw ? ' (' + hw + ')' : '') : '') : '');
      // (EV look, point 10: a narrow cell: held, from here or by bench mode off, since when; the rest in its tooltip)
      const old = r.held && S.now - r.held.at > 12 * 3600e3;
      put(c.held, r.held ? (r.held.by === 'laptop' ? 'this laptop' : 'bench off') : '', r.held ? since(r.held.at) + (old ? ', over 12 h' : '') : '', old ? 'warn' : '',
        r.held ? (r.held.by === 'laptop' ? 'Opened from this computer' : 'Bench mode switched off from the overview') + ' at ' + since(r.held.at) + ': no bench helper opens its page over it or presses anything' + (old ? ' (over 12 hours)' : '') + '.' : '');
      const stale = gone || !r.seen || S.now - r.seen > 30000;
      put(c.seen, gone ? (r.seen ? 'last ' + hms(r.seen).slice(0, 5) : 'never') : r.seen ? hms(r.seen) : 'not yet', '', gone ? 'bad' : '', gone && r.seen ? 'Last read at ' + hms(r.seen) : '');
      tr.classList.toggle('stale', stale);
      tr.classList.toggle('busy', !!r.busy);
      c.busy.textContent = r.busy ? 'runs: ' + r.busy.what + ' (' + (r.busy.by === BY ? 'this window' : 'another window') + ')' : '';
      for (const bt of c.btns) bt.disabled = !up || !!r.busy;
    }
    // (EV look, point 9: what to do when nothing is ticked, said beside the bar, not only in a tooltip; a long list cut short)
    const n = ticked().length;
    $('selN').textContent = !n ? 'None ticked: tick a headset, or use a row\'s own buttons' : n + ' ticked' + (n <= 4 ? ': ' + ticked().join(', ') : '');
    $('all').checked = n > 0 && S.rows.every((r) => r.owner || sel.has(r.name));
    // (EV review: the bar's buttons off while nothing is ticked)
    for (const bt of document.querySelectorAll('[data-sel]')) { bt.disabled = !up || !n; bt.title = n ? TITLE[bt.dataset.act] || '' : 'Tick a headset first'; }
    // the screenshots
    const ss = JSON.stringify(S.rows.filter((r) => r.shot).map((r) => [r.name, r.shot.at]));
    if (ss !== shotsSig) {
      shotsSig = ss;
      const fresh = shotWant ? S.rows.filter((r) => r.shot && shotWant.names.includes(r.name) && r.shot.at >= shotWant.at - 2000).map((r) => r.name) : [];
      $('shots').replaceChildren(...S.rows.filter((r) => r.shot).map((r) => {
        const f = el('figure'), img = el('img');
        img.src = 'api/shot/' + encodeURIComponent(r.name) + '?at=' + r.shot.at; img.alt = 'What ' + r.name + ' showed at ' + hms(r.shot.at);
        const cap = el('figcaption'), bt = el('button', 'btn quiet', 'Clear');
        bt.type = 'button';
        bt.addEventListener('click', async () => { try { await post('api/clearshot', { name: r.name }); } catch {} poll(); });
        cap.append(el('span', '', r.name + ' at ' + hms(r.shot.at) + ' (may show the room)'), bt);
        f.append(img, cap);
        f.dataset.name = r.name;
        if (fresh.includes(r.name)) f.className = 'new';
        return f;
      }));
      // (EV look, point 6: a screenshot taken from this window is brought into view under the bars, and said)
      if (fresh.length) {
        const f = $('shots').querySelector('figure.new');
        if (f) { f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); const im = f.querySelector('img'); if (im && !im.complete) im.addEventListener('load', () => f.scrollIntoView({ block: 'nearest' }), { once: true }); }
        note('The screenshot' + (fresh.length > 1 ? 's' : '') + ' of ' + fresh.join(', ') + (fresh.length > 1 ? ' are' : ' is') + ' under the table (scrolled to it).');
        if (fresh.length >= shotWant.names.length) shotWant = null;
      }
    }
    // the log: done, or FAILED on the headsets that did not do it (EV review: never 'done' for a failure)
    const ls = JSON.stringify(S.log.map((e) => [e.id, e.lines.length, e.done, e.failed]));
    if (ls !== logSig) {
      logSig = ls;
      $('log').replaceChildren(...S.log.map((e) => {
        const li = el('li'), f = e.failed || [];
        li.append(el('b', '', hms(e.at) + ' ' + e.what + (e.names.length ? ' on ' + e.names.join(', ') : '') + (e.code ? ': room ' + e.code : '')), el('span', '', ' (' + (e.by === BY ? 'this window' : 'another window') + (e.done ? '' : ', running') + ')'));
        if (e.done) li.append(el('span', f.length || e.bad ? 'res bad' : 'res', e.bad ? ' FAILED' : f.length ? ' FAILED on ' + f.join(', ') + (f.length < e.names.length ? '; done on the others' : '') : ' done'));
        li.append(el('span', 'lines', e.lines.join('\n')));
        return li;
      }));
    }
    // (this window's last action: its line says done, or FAILED and why, once it ends)
    const me = mine && S.log.find((e) => e.id === mine.id);
    if (me && me.done) {
      const f = me.failed || [], why = f.length ? (me.lines.filter((l) => l.startsWith(f[0] + ': ')).pop() || '').slice(f[0].length + 2) : '';
      const t = mine.what + (f.length ? ' FAILED on ' + f.join(', ') + (f.length < (me.names || []).length ? ' (done on the others)' : '') + (why ? ': ' + (why.length > 120 ? why.slice(0, 117) + '...' : why) : '') : ' on ' + mine.list + ': done');
      note(t + (/[.?!]$/.test(t) ? '' : '.'));
      $('state').classList.toggle('bad', !!f.length);
      mine = null;
    } else if (mine && !me) mine = null;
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
