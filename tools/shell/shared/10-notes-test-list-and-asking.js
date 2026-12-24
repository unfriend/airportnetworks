  // ------------------------------------------------------ the notebook's notes --
  // Notes (v148; the owner, 15 November 2026: the developer notebook's notes read in a headset): a page of the Debug tab in
  // place of its content, as What is new is, developer mode only (devOn, HOST.notes). It reads the relay's notes API as the
  // notes page (notes/index.html) does, through relayFind (the relay this page knows and its password, sent as a Bearer
  // token; never logged, kept or put in an address) and relaySaw (a 401 brings up the shell's password prompts): the list
  // (GET /api/notes, newest first) filtered New / Done / All (this headset's own: localStorage xrNotesFilter), in a view
  // of a fixed height that scrolls as What is new's does (Up and More, the stick: newsStick); a note pressed shows its
  // two pictures (fetched as blobs, createImageBitmap, drawn into the menu's canvas), Play / Stop, Mark done / Mark new,
  // Delete (pressed again within 3 s), and its transcript and pins in a view that scrolls. Playing: a plain <audio>
  // element on an object URL of the note's recording (no AudioContext: sound is the shell's; HOST.audio's own element
  // is the narration's, so not that one), muted while the Sound button is (as the studio's emitters); stopped on Back,
  // when the page goes (another tab, the menu closed: notesStep), when the session ends (watch) and when a note starts
  // recording. Leaving the page drops the pictures and the recording (revoked, closed). Nothing of it is in the room's
  // keys or collab.state()
  const NB = { st: '', err: '', list: [], fl: (v => /^(new|done|all)$/.test(v || '') ? v : 'new')(get('xrNotesFilter')), sc: 0, max: 0, id: '', d: null, dSt: '', dErr: '',
    pics: [null, null], picErr: ['', ''], au: null, auUrl: '', auSt: '', auErr: '', arm: '', armUntil: 0, busy: '', msg: '', gen: 0, v: 0, at: 0 };
  const NOTESV = { h: 860, dh: 560, row: 112, px: 22, lh: 29 };   // (the list's view, the detail's view, a row's height, the type and its line height)
  const notesShown = () => !!(PNL.open && PNL.tab === 'debug' && PNL.page === 'notes');
  const nbBump = () => { NB.v++; };
  const nbArmed = () => !!NB.arm && performance.now() < NB.armUntil;
  const nbMmss = s => { s = Math.max(0, Math.round(+s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const nbWhen = n => { try { return new Date(n.at || n.got || 0).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const nbPins = k => (k || 0) + (k === 1 ? ' pin' : ' pins');
  const notesSig = () => [NB.v, NB.fl, Math.round(NB.sc), nbArmed(), !!HOST.audio.muted, NB.au ? !NB.au.paused : false, nbSnapOn()];
  // Snapshot with notes (tools/bench/SPEC.md 24.2: notes.js's devReplay), on unless switched off on this device
  const nbSnapOn = () => !!nz(() => HOST.notes.replay.on(), false);
  function notesOpen() {
    if (!devOn() || !HOST.notes) return;
    PNL.tab = 'debug'; PNL.page = 'notes'; PNL.code = ''; PNL.pass = ''; PNL.home = false;
    notesRelease(); NB.sc = 0; NB.msg = '';
    PNL.used = performance.now();
    log('notes page', { open: true });
    notesLoad();
  }
  // a call to the relay's notes API: the response, or an error whose code says which line to show ('relay': none known,
  // 'pass': it wants its password) and whose message never holds the password
  async function nbFetch(path, body, ms, blob) {
    const r = await relayFind();
    if (!r || !r.base) throw Object.assign(new Error('no relay'), { code: 'relay' });
    const ab = new AbortController(), to = setTimeout(() => ab.abort(), ms || 10000), h = r.token ? { Authorization: 'Bearer ' + r.token } : {};
    let res;
    try {
      res = await fetch(r.base + path, body === undefined ? { cache: 'no-store', headers: h, signal: ab.signal } :
        { method: 'POST', cache: 'no-store', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: JSON.stringify(body), signal: ab.signal });
    } catch (e) { clearTimeout(to); throw new Error(navigator.onLine === false ? 'offline' : 'the relay could not be reached'); }
    let j = null, b = null;
    try { if (blob && res.ok) b = await res.blob(); else j = await res.json(); } catch (e) { /* not JSON, or cut */ } finally { clearTimeout(to); }
    try { relaySaw(r.base, res.status, r.token || '', j); } catch (e) { /* no prompt */ }
    if (res.status === 401) throw Object.assign(new Error('password'), { code: 'pass' });
    if (res.status === 404 && path === '/api/notes') throw new Error('this relay keeps no notes');
    if (!res.ok) throw new Error('the relay answered ' + res.status + (j && typeof j.error === 'string' ? ': ' + j.error.slice(0, 80) : ''));
    if (blob && !b) throw new Error('the file was cut off');
    return blob ? b : j;
  }
  const nbFail = e => (e && e.code === 'relay' ? 'relay' : e && e.code === 'pass' ? 'pass' : 'err');
  async function notesLoad() {
    if (NB.st === 'busy') return;
    NB.st = 'busy'; NB.err = ''; nbBump();
    try {
      const j = await nbFetch('/api/notes');
      NB.list = j && Array.isArray(j.notes) ? j.notes.filter(n => n && typeof n.id === 'string') : [];
      NB.st = 'ok'; NB.at = Date.now();
      if (NB.id && !NB.list.some(n => n.id === NB.id)) notesClose();   // (deleted elsewhere)
    } catch (e) { NB.st = nbFail(e); NB.err = e.message; }
    nbBump();
  }
  const nbShown = () => NB.list.filter(n => NB.fl === 'all' || (NB.fl === 'done' ? n.status === 'done' : n.status !== 'done'));
  function notesFilter(f) { NB.fl = f; NB.sc = 0; put('xrNotesFilter', f === 'new' ? '' : f); nbBump(); }
  // a note pressed in the list: its record, then its two pictures (the recording only when played)
  async function notesShow(id) {
    notesClose();
    const g = NB.gen;
    NB.id = id; NB.dSt = 'busy'; NB.sc = 0; nbBump();
    log('notes page', { show: id });
    try {
      const d = await nbFetch('/api/notes/' + encodeURIComponent(id));
      if (g !== NB.gen) return;
      NB.d = d; NB.dSt = 'ok';
    } catch (e) { if (g !== NB.gen) return; NB.dSt = nbFail(e); NB.dErr = e.message; nbBump(); return; }
    nbBump();
    (NB.d.shots || []).slice(0, 2).forEach(async (s, i) => {
      if (!s || s.err || !s.size) { NB.picErr[i] = s && s.err ? s.err : 'none'; nbBump(); return; }
      NB.picErr[i] = 'busy';
      try {
        const b = await nbFetch('/api/notes/' + encodeURIComponent(id) + '/shot/' + (i + 1), undefined, 30000, true), bm = await nbBitmap(b);
        if (g !== NB.gen) { if (bm && bm.close) bm.close(); return; }
        NB.pics[i] = bm; NB.picErr[i] = '';
      } catch (e) { if (g === NB.gen) NB.picErr[i] = e.message; }
      nbBump();
    });
  }
  // a picture from its blob: an ImageBitmap (no address of it at all), else an Image on an object URL revoked once drawn in
  async function nbBitmap(b) {
    if (typeof createImageBitmap === 'function') return createImageBitmap(b);
    const u = URL.createObjectURL(b), im = new Image();
    try { im.src = u; await im.decode(); return im; } finally { URL.revokeObjectURL(u); }
  }
  // back to the list: the pictures, the recording and its sound gone
  function notesClose() {
    NB.gen++;
    notesStop('close');
    for (const p of NB.pics) if (p && p.close) try { p.close(); } catch (e) { /* gone */ }
    NB.pics = [null, null]; NB.picErr = ['', '']; NB.d = null; NB.id = ''; NB.dSt = ''; NB.dErr = ''; NB.arm = ''; NB.busy = ''; NB.sc = 0;
    if (NB.auUrl) { URL.revokeObjectURL(NB.auUrl); NB.auUrl = ''; }
    NB.au = null; NB.auSt = ''; NB.auErr = '';
    nbBump();
  }
  // the page left (Back, another tab, the menu closed, the session over): all of a note's let go, the list kept
  function notesRelease() { if (NB.id || NB.au || NB.auUrl || NB.pics.some(Boolean)) notesClose(); NB.msg = ''; }
  async function notesPlay() {
    if (NB.au && !NB.au.paused) { notesStop('stop'); return; }
    const id = NB.id, g = NB.gen;
    if (!id || NB.auSt === 'busy') return;
    if (HOST.notes && HOST.notes.state && HOST.notes.state().rec) return;   // (not while a note records)
    if (!NB.au) {
      NB.auSt = 'busy'; NB.auErr = ''; nbBump();
      try {
        const b = await nbFetch('/api/notes/' + encodeURIComponent(id) + '/audio', undefined, 60000, true);
        if (g !== NB.gen) return;
        NB.auUrl = URL.createObjectURL(b);
        const a = new Audio(NB.auUrl);
        a.preload = 'auto';
        a.onended = () => { if (NB.au === a) { NB.auSt = 'ended'; nbBump(); } };
        a.onerror = () => { if (NB.au === a) { NB.auSt = 'err'; NB.auErr = 'this headset cannot play it' + (a.error ? ' (code ' + a.error.code + ')' : ''); nbBump(); } };
        NB.au = a;
      } catch (e) { if (g === NB.gen) { NB.auSt = 'err'; NB.auErr = e.message; nbBump(); } return; }
    }
    const a = NB.au;
    a.muted = !!HOST.audio.muted;
    if (NB.auSt === 'ended') a.currentTime = 0;
    NB.auSt = 'play'; nbBump();
    log('notes page', { play: id });
    // (a pause before it began rejects with AbortError: stopped, not failed)
    try { await a.play(); } catch (e) { if (NB.au === a && NB.auSt === 'play' && !(e && e.name === 'AbortError')) { NB.auSt = 'err'; NB.auErr = 'it would not start (' + (e && e.name || 'refused') + ')'; nbBump(); } }
  }
  function notesStop(why) {
    const a = NB.au;
    if (a && !a.paused) { try { a.pause(); } catch (e) { /* gone */ } log('notes page', { stop: why || '' }); }
    if (a && NB.auSt === 'play') NB.auSt = 'paused';
    nbBump();
  }
  async function notesMark(id = NB.id) {
    const n = NB.list.find(x => x.id === id), cur = (id === NB.id && NB.d && NB.d.status) || (n && n.status), st = cur === 'done' ? 'new' : 'done', g = NB.gen;
    if (!id || NB.busy) return;
    NB.busy = 'mark'; nbBump();
    try {
      const j = await nbFetch('/api/notes/' + encodeURIComponent(id), { status: st });
      if (n) n.status = st;
      if (g === NB.gen && NB.d && id === NB.id) NB.d.status = j && j.status ? j.status : st;
      NB.msg = st === 'done' ? 'Marked done.' : 'Marked new.';
      log('notes page', { mark: st });
    } catch (e) { NB.msg = e.code === 'pass' ? 'The relay wants its password.' : 'Not changed: ' + e.message + '.'; }
    if (g === NB.gen) NB.busy = '';
    nbBump();
  }
  async function notesDelete(id = NB.id) {
    if (!id || NB.busy) return;
    if (!nbArmed() || NB.arm !== id) { NB.arm = id; NB.armUntil = performance.now() + 3000; nbBump(); return; }
    NB.arm = ''; NB.busy = 'del'; nbBump();
    try {
      await nbFetch('/api/notes/' + encodeURIComponent(id) + '/delete', {});
      NB.list = NB.list.filter(x => x.id !== id);
      if (NB.id === id) notesClose();
      NB.busy = '';   // (a row's note is not the open one: nothing else lets the page go again)
      NB.msg = 'Note deleted.';
      log('notes page', { deleted: id });
    } catch (e) { NB.msg = e.code === 'pass' ? 'The relay wants its password.' : 'Not deleted: ' + e.message + '.'; NB.busy = ''; }
    nbBump();
  }
  // Mark all done: every new note the list shows, after a second press within 3 s (as the notes page's)
  async function notesMarkAll() {
    if (NB.busy) return;
    if (!nbArmed() || NB.arm !== '*all') { NB.arm = '*all'; NB.armUntil = performance.now() + 3000; nbBump(); return; }
    NB.arm = ''; NB.busy = 'all'; nbBump();
    const todo = nbShown().filter(n => n.status !== 'done');
    let ok = 0, bad = '';
    for (const n of todo) {
      try { await nbFetch('/api/notes/' + encodeURIComponent(n.id), { status: 'done' }); n.status = 'done'; ok++; if (NB.d && n.id === NB.id) NB.d.status = 'done'; }
      catch (e) { bad = e.code === 'pass' ? 'The relay wants its password.' : e.message; if (e.code === 'pass') break; }
    }
    NB.busy = '';
    NB.msg = bad ? `${ok} marked done; the rest not: ${bad}` : `${ok} marked done.`;
    log('notes page', { markAll: ok });
    nbBump();
  }
  function notesScroll(px) {
    const old = NB.sc || 0;
    NB.sc = Math.max(0, Math.min(NB.max || 0, old + px));
    if (Math.round(NB.sc) !== Math.round(old) && OV.panel) OV.panel.sig = '';
  }
  // every frame of a session: the page gone (another tab, the menu closed) lets its note go; a note recording, or the page
  // gone, stops the sound; the sound follows the Sound button
  function notesStep() {
    if (!notesShown()) { if (NB.id || NB.au || NB.auUrl) notesRelease(); return; }
    const a = NB.au;
    if (!a) return;
    if (!a.paused && HOST.notes && HOST.notes.state && HOST.notes.state().rec) notesStop('recording');
    if (a.muted !== !!HOST.audio.muted) a.muted = !!HOST.audio.muted;
  }
  // the one line that says how the fetching goes (never the password)
  function nbLine(st, err) {
    if (st === 'relay') return ['No relay is known here: notes are kept by a relay (start or join a room through one, or open the app from it).', AMBER];
    if (st === 'pass') return ['The relay wants its password: enter it under Circles (Relay password), in the Shared dialog or on the notes page.', AMBER];
    if (st === 'busy') return ['Fetching the notes...', MUTED];
    if (st === 'err') return ['Could not fetch the notes: ' + (err || 'no answer') + '.', AMBER];
    return null;
  }
  // a pin in words (as the notes page says it)
  function nbPinText(p, off) {
    const h = p.hit || {}, e = p.el;
    let w = '';
    if (h.kind === 'shell') w = 'the ' + (h.what || 'shell') + (h.id ? ', ' + h.id : '');
    else if (h.kind === 'panel') w = 'the story\'s ' + (h.panel || '') + ' panel';
    else if (h.kind === 'scene') w = 'the scene: ' + (h.path || []).join(' > ');
    else if (h.kind === 'none') w = 'nothing';
    else if (e) w = (e.tag || 'element') + (e.id ? '#' + e.id : '') + (e.text ? ' "' + e.text + '"' : '');
    return 'Pin ' + p.n + ' at ' + nbMmss(Math.max(0, (+p.t || 0) - off)) + ': ' + (w || 'unknown');
  }
  function notesPage(S, x, y, w) {
    return NB.id ? notePage(S, x, y, w) : notesListPage(S, x, y, w);
  }

  // ------------------------------------------------------ everyone into one story --
  // Everyone into one story (sameSet, above): a page of the Debug tab in place of its content, as Notes is, developer mode
  // in a room only. What it does, who set it and Release while it holds, the stories two to a row (the one picked lit; the
  // story here, or the one on, at first), one set at a time as the page after it (v404: with every experiment on it the page
  // was taller than its canvas, and its last buttons off it), the other set, then Everyone into this story and Back
  const samePg = k => (!k || HOST.list.some(m => m.key === k) ? 'main' : 'exp');
  function sameOpen() {
    if (!devOn() || !C.code) return;
    PNL.tab = 'debug'; PNL.page = 'same'; PNL.code = ''; PNL.pass = ''; PNL.home = false;
    const v = sameKey();
    HERD.pick = v ? v.story : HOST.stories().some(m => m.key === HOST.curKey) ? HOST.curKey : HERD.pick;
    HERD.pg = samePg(HERD.pick);
    PNL.used = performance.now();
    log('one story page', { open: true });
  }
  function samePage(S, x, y, w) {
    const ctx = S.ctx, v = sameKey(), N = sameNow(), bw = (w - 16) / 2, list = HOST.stories();
    if (!list.some(m => m.key === HERD.pick)) HERD.pick = '';
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText('Everyone into one story', x, y); y += 48;
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    y += wrapText(ctx, 'Every headset in this room goes into the story picked here, at the room\'s All stories circle, from its start, and stays in it until you release it. The other circles are hidden meanwhile.', x, y, w, 28, 3) + 14;
    if (v) {
      const m = meta(v.story), who = v.by === C.id ? 'you' : (member(v.by) || {}).name || 'someone';
      ctx.font = FONT(22, 700); ctx.fillStyle = CYAN;
      y += wrapText(ctx, 'On: ' + ((m && m.title) || v.story) + ', set by ' + who + (N ? '' : ' (its circle is gone: release it)'), x, y, w, 30, 2) + 12;
      button(S, 'same:release', x, y, w, 60, 'Release', () => sameRelease(), { px: 24, primary: true });
      y += 76;
    }
    // presenter mode (PR): its switch (while one story holds, at once; before, whether it comes with Everyone into this story)
    // and who presents, a page of its own (presPage)
    const pk = v ? presKey() : null, pOn = v ? !!pk : HERD.pres;
    button(S, 'same:pres', x, y, bw, 60, 'Presenter mode: ' + (pOn ? 'on' : 'off'), () => { if (v) presSet(!pk); else HERD.pres = !HERD.pres; }, { px: 21, on: pOn });
    if (pk) button(S, 'same:presenter', x + bw + 16, y, bw, 60, 'Presenter: ' + presName(pk) + (!member(pk.id) ? ' (away)' : presQuiet(pk) ? ' (not heard)' : presOnPage(pk) ? ' (page)' : ''), () => { PNL.page = 'pres'; }, { px: 20 });
    else { ctx.font = FONT(20); ctx.fillStyle = MUTED; wrapText(ctx, v ? 'Everyone points as ever' : 'On: only you point, then whoever you pick', x + bw + 16, y + 4, bw, 26, 2); }
    y += 76;
    // (AC) the stories switched off at the room's circles: a page of its own (soffPage), entered here, since the Debug tab has
    // no room for another row (about 1,890 px of 1,920 at its tallest)
    const so = soffKey(), soS = !!so && soffList().some(m => so.off.includes(m.key));
    button(S, 'same:off', x, y, bw, 60, 'Stories at the circles', () => soffOpen(), { px: 21, on: soS, tog: null });
    ctx.font = FONT(20); ctx.fillStyle = MUTED; wrapText(ctx, soS ? 'Some are switched off at the All stories circles' : 'Which stories the All stories circles show', x + bw + 16, y + 4, bw, 26, 2);
    y += 76;
    const L = list.filter(m => samePg(m.key) === HERD.pg), exp = HERD.pg === 'exp';
    ctx.font = FONT(22, 700); ctx.fillStyle = MUTED; ctx.fillText(exp ? 'PICK A STORY: THE EXPERIMENTS SET' : 'PICK A STORY: THE MAIN STORIES', x, y); y += 36;
    L.forEach((m, i) => {
      button(S, 'same:pick:' + m.key, x + (i % 2) * (bw + 16), y, bw, 52, m.title, () => { HERD.pick = m.key; }, { px: 20, on: HERD.pick === m.key, tog: null });
      if (i % 2 || i === L.length - 1) y += 60;
    });
    y += 8;
    if (exp || list.some(m => samePg(m.key) === 'exp')) { button(S, exp ? 'same:set:main' : 'same:set:exp', x, y, w, 60, exp ? 'The main stories' : 'The Experiments set', () => { HERD.pg = exp ? 'main' : 'exp'; }, { px: 21, tog: null }); y += 76; }
    button(S, 'same:go', x, y, bw, 60, 'Everyone into this story', HERD.pick ? () => sameSet(HERD.pick, v ? undefined : { pres: HERD.pres }) : null, { px: 21, primary: !!HERD.pick && !(v && v.story === HERD.pick) });
    button(S, 'same:back', x + bw + 16, y, bw, 60, 'Back', () => { PNL.page = 'main'; }, { px: 22 });
    return y + 76;
  }

  // presenter mode's people (presWho, PR): who presents, two to a row (the presenter lit; anyone but cameras and the output
  // page), a presenter who has left the room said so, then Back to the one-story page
  function presPage(S, x, y, w) {
    const ctx = S.ctx, P = presNow(), bw = (w - 16) / 2, list = presPeople();
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText('Who presents', x, y); y += 48;
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    y += wrapText(ctx, 'Only the presenter\'s ray and presses act in the scene. Everyone else keeps their own menu. Pick who presents.', x, y, w, 28, 3) + 14;
    // (said in amber: the presenter gone, silent, or a page, so no headset points in the scene meanwhile)
    const warn = !P ? '' : !member(P.id) ? 'The presenter (' + presName(P.v) + ') has left: pick another, or wait until they are back.' :
      presQuiet(P.v) ? 'The presenter (' + presName(P.v) + ') has not been heard from for a few seconds: pick another, or wait.' :
        presOnPage(P.v) ? 'A page presents (' + presName(P.v) + '): no headset points in the scene until you pick one.' : '';
    if (warn) { ctx.font = FONT(22, 700); ctx.fillStyle = '#ffb43b'; y += wrapText(ctx, warn, x, y, w, 30, 2) + 12; }
    list.forEach((m, i) => {
      button(S, 'pres:' + m.id, x + (i % 2) * (bw + 16), y, bw, 52, presLabel(m), P ? () => presWho(m.id) : null, { px: 20, on: !!P && P.id === m.id, tog: null });
      if (i % 2 || i === list.length - 1) y += 60;
    });
    y += 8;
    button(S, 'pres:back', x, y, w, 60, 'Back', () => { PNL.page = 'same'; }, { px: 22 });
    return y + 76;
  }

  // ------------------------------------------------------ stories switched off at the circles --
  // (AC, soffSet above) a page of the Debug tab in place of its content, entered from Everyone into one story's page (the tab
  // itself has no room for another row) and Back to it, developer mode in a room only: what it does, Show all, the main set
  // or the Experiments set (one at a time, so the page stays short), their stories two to a row, lit while shown (a press
  // switches one off or on for the whole room at once), the other set, Back
  function soffOpen() {
    if (!devOn() || !C.code) return;
    PNL.tab = 'debug'; PNL.page = 'off'; PNL.code = ''; PNL.pass = ''; PNL.home = false;
    PNL.used = performance.now();
    log('stories off page', { open: true });
  }
  function soffPage(S, x, y, w) {
    const ctx = S.ctx, v = soffKey(), off = new Set(v ? v.off : []), all = soffList(), bw = (w - 16) / 2, some = all.some(m => off.has(m.key));
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText('Stories at the circles', x, y); y += 48;
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    y += wrapText(ctx, 'Lit stories show at every All stories circle in this room, in the headsets and on the pages. Press one to switch it off or on for everyone. A story playing keeps playing.', x, y, w, 28, 3) + 14;
    button(S, 'off:all', x, y, bw, 60, 'Show all', some ? () => soffSet([], false) : null, { px: 22, primary: some });
    ctx.font = FONT(20); ctx.fillStyle = MUTED;
    wrapText(ctx, !some ? 'Every story shows' : all.some(m => !off.has(m.key)) ? 'Some are switched off' : 'Every story is off: the circles say so', x + bw + 16, y + 4, bw, 26, 2);
    y += 76;
    const ex = all.some(m => m.set === 'exp');
    if (SOFF.pg === 'exp' && !ex) SOFF.pg = 'main';
    ctx.font = FONT(22, 700); ctx.fillStyle = MUTED; ctx.fillText(SOFF.pg === 'exp' ? 'THE EXPERIMENTS SET' : 'THE MAIN STORIES', x, y); y += 36;
    const L = all.filter(m => m.set === SOFF.pg);
    L.forEach((m, i) => {
      const on = !off.has(m.key);
      // (Off: first, so a long title cut to the button never loses it)
      button(S, 'off:key:' + m.key, x + (i % 2) * (bw + 16), y, bw, 52, on ? m.title : 'Off: ' + m.title, () => soffSet(m.key, on), { px: 20, on, color: on ? undefined : FAINT });
      if (i % 2 || i === L.length - 1) y += 60;
    });
    y += 8;
    // (the other set, a page of its own; then Back to the one-story page)
    if (ex) button(S, SOFF.pg === 'exp' ? 'off:set:main' : 'off:set:exp', x, y, bw, 60, SOFF.pg === 'exp' ? 'The main stories' : 'The Experiments set', () => { SOFF.pg = SOFF.pg === 'exp' ? 'main' : 'exp'; }, { px: 21, tog: null });
    button(S, 'off:back', ex ? x + bw + 16 : x, y, ex ? bw : w, 60, 'Back', () => { PNL.page = 'same'; }, { px: 22 });
    return y + 76;
  }

  // ------------------------------------------------------ the release's test list --
  // Test list (tools/bench/SPEC.md 28.4): a page of the Debug tab in place of its content, as Notes is, developer mode only
  // (HOST.notes.checks, notes.js: whatsnew.json's test lines and this headset's marks, devChecks). Four lines a page, each
  // up to three lines of text and its mark, Pass, Fail and Skip under it; Fail then asks Say what went wrong? with Record
  // (the notebook's recording tagged with the line: Stop and send here, or a hold of B or Y, ends and sends it) and No;
  // Previous, Next, Back. Marks stay on this headset; nothing of it is in the room's keys or collab.state()
  const CKP = { pg: 0, ask: '', per: 4 };
  const ckApi = () => (HOST.notes && HOST.notes.checks) || null;
  const checksSig = () => { const A = ckApi(); return [CKP.pg, CKP.ask, A ? nz(() => A.sig(), '') : '']; };
  function checksOpen() {
    const A = ckApi();
    if (!devOn() || !A) return;
    PNL.tab = 'debug'; PNL.page = 'checks'; PNL.code = ''; PNL.pass = ''; PNL.home = false;
    CKP.pg = 0; CKP.ask = '';
    PNL.used = performance.now();
    log('checks page', { open: true });
    A.load();
  }
  function checksPage(S, x, y, w) {
    const ctx = S.ctx, A = ckApi(), v = nz(() => A.view(), null) || { version: '', lines: null, busy: false, err: '', rec: '' }, b3 = (w - 32) / 3;
    const recNow = !!nz(() => HOST.notes.state().rec, false);
    if (!v.lines && !v.busy && !v.err) nz(() => A.load(), null);   // (the page reached without Test list's press: fetched now)
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText('Test list', x, y);
    if (v.version) { ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.textAlign = 'right'; ctx.fillText(fit(ctx, v.version.replace(/^networks-/, ''), 260), x + w, y + 6); ctx.textAlign = 'left'; }
    y += 50;
    const lines = v.lines || [], pages = Math.max(1, Math.ceil(lines.length / CKP.per));
    CKP.pg = Math.max(0, Math.min(pages - 1, CKP.pg));
    const msg = v.rec ? ['Recording: say what went wrong, then Stop and send (or hold B or Y).', AMBER] : !v.lines ? [v.busy ? 'Fetching the test lines...' : 'Could not fetch the test lines (whatsnew.json): ' + (v.err || 'not yet asked') + '.', v.busy ? MUTED : AMBER] :
      !lines.length ? ['This release has no test lines.', MUTED] : ['Lines ' + (CKP.pg * CKP.per + 1) + ' to ' + Math.min(lines.length, (CKP.pg + 1) * CKP.per) + ' of ' + lines.length + '. Marks stay on this headset; a fail can carry a voice note.', MUTED];
    ctx.font = FONT(21); ctx.fillStyle = msg[1]; y += wrapText(ctx, msg[0], x, y, w, 28, 2) + 14;
    const word = r => (r === 'pass' ? 'passed' : r === 'fail' ? 'failed' : r === 'skip' ? 'skipped' : '');
    lines.slice(CKP.pg * CKP.per, (CKP.pg + 1) * CKP.per).forEach(l => {
      const n = +l.id.split('-')[0] + 1, rec = v.rec === l.id, ask = CKP.ask === l.id && !rec;
      ctx.font = FONT(22, 700); ctx.fillStyle = l.r === 'fail' ? AMBER : l.r ? CYAN : MUTED; ctx.fillText(String(n), x, y);
      ctx.font = FONT(22); ctx.fillStyle = INK; y += wrapText(ctx, l.text, x + 36, y, w - 36, 29, 3) + 8;
      const bw3 = 150, bx = x + 36;
      if (rec) {
        ctx.font = FONT(21); ctx.fillStyle = AMBER; ctx.fillText('Recording...', bx, y + 14);
        button(S, 'checks:stop', bx + 180, y, 240, 52, 'Stop and send', () => { if (HOST.notes.state().rec) HOST.notes.stop(true); }, { px: 21, primary: true });
      } else if (ask) {
        ctx.font = FONT(21); ctx.fillStyle = INK; ctx.fillText('Say what went wrong?', bx, y + 14);
        button(S, 'checks:rec:' + l.id, bx + 250, y, bw3, 52, 'Record', recNow ? null : () => { CKP.ask = ''; A.voice(l.id); }, { px: 21, primary: true });
        button(S, 'checks:no:' + l.id, bx + 250 + bw3 + 12, y, bw3, 52, 'No', () => { CKP.ask = ''; }, { px: 21 });
      } else {
        [['pass', 'Pass'], ['fail', 'Fail'], ['skip', 'Skip']].forEach(([r, t], i) => button(S, 'checks:' + r + ':' + l.id, bx + i * (bw3 + 12), y, bw3, 52, t,
          () => { if (r === 'fail') { A.mark(l.id, 'fail'); CKP.ask = l.id; } else { CKP.ask = ''; A.mark(l.id, r); } }, { px: 21, on: l.r === r, tog: null }));
        if (l.r) { ctx.font = FONT(20); ctx.fillStyle = l.r === 'fail' ? AMBER : MUTED; ctx.fillText(fit(ctx, word(l.r) + (l.note ? ', note ' + l.note : ''), w - 36 - 3 * (bw3 + 12) - 8), bx + 3 * (bw3 + 12) + 4, y + 15); }
      }
      y += 52 + 22;
    });
    button(S, 'checks:prev', x, y, b3, 58, 'Previous', CKP.pg > 0 ? () => { CKP.pg--; CKP.ask = ''; } : null, { px: 23 });
    button(S, 'checks:next', x + b3 + 16, y, b3, 58, 'Next', CKP.pg < pages - 1 ? () => { CKP.pg++; CKP.ask = ''; } : null, { px: 23 });
    button(S, 'checks:back', x + 2 * (b3 + 16), y, b3, 58, 'Back', () => { CKP.ask = ''; PNL.page = 'main'; }, { px: 23 });
    return y + 58 + 28;
  }
  // the list: New / Done / All and Refresh, a line on how the fetching goes, the notes in a view that scrolls, Back
  function notesListPage(S, x, y, w) {
    const ctx = S.ctx, bw = (w - 16) / 2, list = nbShown(), nNew = NB.list.filter(n => n.status !== 'done').length;
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText('Notes', x, y);
    if (NB.st === 'ok') { ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.textAlign = 'right'; ctx.fillText(fit(ctx, nNew + ' new · ' + NB.list.length + ' in all', 300), x + w, y + 6); ctx.textAlign = 'left'; }
    y += 50;
    const f4 = (w - 48) / 4;
    [['new', 'New'], ['done', 'Done'], ['all', 'All']].forEach(([k, l], i) => button(S, 'notes:f:' + k, x + i * (f4 + 16), y, f4, 56, l, () => notesFilter(k), { on: NB.fl === k, tog: null, px: 23 }));
    button(S, 'notes:refresh', x + 3 * (f4 + 16), y, f4, 56, NB.st === 'busy' ? 'Fetching' : 'Refresh', NB.st === 'busy' ? null : () => notesLoad(), { px: 22 });
    y += 72;
    // (every new note shown, done at once: a second press within 3 s)
    const nAll = list.filter(n => n.status !== 'done').length;
    if (NB.st === 'ok' && (nAll || NB.busy === 'all')) {
      const armedAll = nbArmed() && NB.arm === '*all';
      button(S, 'notes:all', x, y, w, 54, NB.busy === 'all' ? 'Marking...' : armedAll ? 'Press again to mark ' + nAll + ' done' : 'Mark all done (' + nAll + ')', NB.busy ? null : () => notesMarkAll(), { px: 22, color: armedAll ? AMBER : undefined });
      y += 68;
    }
    const L = nbLine(NB.st, NB.err) || (NB.msg ? [NB.msg, MUTED] : null);
    if (L) { ctx.font = FONT(21); ctx.fillStyle = L[1]; y += wrapText(ctx, L[0], x, y, w, 28, 2) + 12; }
    NB.max = 0;
    if (NB.st === 'ok' && !list.length) {
      ctx.font = FONT(23); ctx.fillStyle = MUTED; ctx.fillText(NB.fl === 'new' ? 'No new notes.' : NB.fl === 'done' ? 'No notes marked done.' : 'No notes yet.', x, y + 6); y += 56;
    } else if (list.length) {
      const RH = NOTESV.row, gap = 10, H = list.length * (RH + gap) - gap, vh = Math.min(NOTESV.h, H), max = Math.max(0, H - NOTESV.h);
      NB.max = max; NB.sc = Math.max(0, Math.min(max, NB.sc || 0));
      const top = y, bot = top + vh;
      list.forEach((n, k) => {
        const ry = top + k * (RH + gap) - Math.round(NB.sc);
        if (ry + RH <= top || ry >= bot) return;
        const cy = Math.max(top, ry), ch = Math.min(bot, ry + RH) - cy;
        const rw = w - (max > 0 ? 14 : 0), whole = ry >= top && ry + RH <= bot;
        // (Done and Delete on the row itself, as the notes page has them beside Open: only on a row in full view)
        const bh = 44, bw2 = 150, by = ry + RH - bh - 10, armedRow = nbArmed() && NB.arm === n.id;
        const acts = whole ? [
          ['notes:d:' + n.id, x + rw - 14 - 2 * bw2 - 12, n.status === 'done' ? 'Mark new' : 'Mark done', () => notesMark(n.id), {}],
          ['notes:x:' + n.id, x + rw - 14 - bw2, armedRow ? 'Press again' : 'Delete', () => notesDelete(n.id), { color: armedRow ? AMBER : undefined }],
        ] : [];
        const paintActs = () => { for (const [id, bx, l, fn, o] of acts) paintButton(S, id, bx, by, bw2, bh, l, NB.busy ? null : fn, Object.assign({ px: 20 }, o)); };
        const paint = () => { ctx.save(); ctx.beginPath(); ctx.rect(x - 4, cy, w + 8, ch); ctx.clip(); nbRow(S, 'notes:n:' + n.id, n, x, ry, rw, RH, acts.length ? 2 * bw2 + 26 : 0); ctx.restore(); paintActs(); };
        paint();
        S.regions.push({ id: 'notes:n:' + n.id, x, y: cy, w: rw, h: ch, fn: () => notesShow(n.id), label: nbWhen(n), tog: null, paint });
        if (!NB.busy) for (const [id, bx, l, fn, o] of acts) S.regions.push({ id, x: bx, y: by, w: bw2, h: bh, fn, label: l, tog: null, paint: () => paintButton(S, id, bx, by, bw2, bh, l, fn, Object.assign({ px: 20 }, o)) });
      });
      if (max > 0) nbBar(ctx, x + w - 6, top, vh, H, NB.sc, max);
      y = bot + 12;
      if (max > 0) {
        const step = Math.round(NOTESV.h * 0.7);
        button(S, 'notes:up', x, y, bw, 54, 'Up', NB.sc > 0 ? () => notesScroll(-step) : null, { px: 24 });
        button(S, 'notes:more', x + bw + 16, y, bw, 54, 'More', NB.sc < max ? () => notesScroll(step) : null, { px: 24 });
        y += 70;
      }
    }
    button(S, 'notes:back', x, y, bw, 62, 'Back', () => { notesRelease(); PNL.page = 'main'; }, { px: 25 });
    // (a note recorded here carries a replay snapshot for the headset bench, tools/bench/SPEC.md 24.2: said, and switched off here)
    if (HOST.notes && HOST.notes.replay) {
      const so = nbSnapOn();
      button(S, 'notes:snap', x + bw + 16, y, bw, 62, 'Snapshot with notes: ' + (so ? 'on' : 'off'), () => { HOST.notes.replay.set(!so).then(nbBump, nbBump); nbBump(); }, { px: 21, on: so });
      y += 62 + 14;
      ctx.font = FONT(20); ctx.fillStyle = MUTED;
      y += wrapText(ctx, (so ? 'With the story\'s state and where you stood (test relay only). ' : 'No snapshot with notes on this headset. ') + 'Hold B or Y to record a note. On a laptop: notes/ (the notes page) copies one as Markdown.', x, y, w, 27, 3);
      return y + 34;
    }
    ctx.font = FONT(20); ctx.fillStyle = MUTED; wrapText(ctx, 'Hold B or Y to record a note. On a laptop: notes/ (the notes page) copies one as Markdown.', x + bw + 16, y + 2, bw, 27, 3);
    return y + 62 + 34;
  }
  // a note's row: when, its length and pins, new or done, the first line of its transcript
  function nbRow(S, id, n, x, y, w, h, room = 0) {
    const ctx = S.ctx, hov = S.hover === id, done = n.status === 'done';
    rr(ctx, x, y, w, h, 10); ctx.fillStyle = hov ? 'rgba(149,166,189,0.30)' : 'rgba(149,166,189,0.13)'; ctx.fill();
    if (hov) { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(149,166,189,0.55)'; ctx.stroke(); }
    const tag = done ? 'done' : 'new';
    ctx.font = FONT(19, 700); const tw = ctx.measureText(tag).width + 20;
    rr(ctx, x + w - 14 - tw, y + 14, tw, 28, 14); ctx.fillStyle = done ? 'rgba(149,166,189,0.25)' : 'rgba(70,217,255,0.22)'; ctx.fill();
    ctx.fillStyle = done ? MUTED : CYAN; ctx.textAlign = 'center'; ctx.fillText(tag, x + w - 14 - tw / 2, y + 18); ctx.textAlign = 'left';
    ctx.font = FONT(23, 700); ctx.fillStyle = done ? MUTED : INK;
    const when = fit(ctx, nbWhen(n), w * 0.55); ctx.fillText(when, x + 16, y + 14);
    const ww = ctx.measureText(when).width;
    ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, ' · ' + nbMmss(n.dur) + ' · ' + nbPins(n.pins) + (n.audio ? '' : ' · no sound'), w - 46 - tw - ww), x + 16 + ww, y + 16);
    const tr = typeof n.transcript === 'string' ? n.transcript.replace(/\s+/g, ' ').trim() : null;
    ctx.font = FONT(NOTESV.px); ctx.fillStyle = tr ? INK : FAINT;
    ctx.fillText(fit(ctx, tr ? tr : tr === '' ? 'Nothing was heard.' : 'Not transcribed yet.', w - 32 - room), x + 16, y + 50);
    ctx.font = FONT(19); ctx.fillStyle = FAINT;
    const st = n.station, where = [n.story, st && (st.title || st.story) && (st.title || st.story) !== n.story ? st.title || st.story : '', n.device, n.release].filter(Boolean).join(' · ');
    ctx.fillText(fit(ctx, where || ' ', w - 32 - room), x + 16, y + 82);
  }
  // a thin bar at the right edge: where in the view (as What is new's)
  function nbBar(ctx, bx, top, vh, H, sc, max) {
    const th = Math.max(40, vh * vh / H), ty = top + (vh - th) * (sc / max);
    rr(ctx, bx, top, 6, vh, 3); ctx.fillStyle = 'rgba(149,166,189,0.15)'; ctx.fill();
    rr(ctx, bx, ty, 6, th, 3); ctx.fillStyle = 'rgba(149,166,189,0.65)'; ctx.fill();
  }
  // a note: when, how long, where; its two pictures; Play, Mark, Delete; its transcript and pins in a view that scrolls; Back
  function notePage(S, x, y, w) {
    const ctx = S.ctx, bw = (w - 16) / 2, n = NB.list.find(z => z.id === NB.id) || { id: NB.id }, d = NB.d, src = d || n, done = (d ? d.status : n.status) === 'done';
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, nbWhen(src) || 'Note', w - 110), x, y);
    ctx.font = FONT(21, 700); ctx.fillStyle = done ? MUTED : CYAN; ctx.textAlign = 'right'; ctx.fillText(done ? 'done' : 'new', x + w, y + 6); ctx.textAlign = 'left';
    y += 44;
    const c = (d && d.context) || {}, pinsN = d ? (d.pins || []).length : n.pins;
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    ctx.fillText(fit(ctx, [nbMmss(src.dur), nbPins(pinsN), d ? d.kind : n.kind, c.story || n.story, c.release || n.release].filter(Boolean).join(' · '), w), x, y);
    y += 40;
    const L = d ? null : nbLine(NB.dSt === 'busy' ? 'busy' : NB.dSt, NB.dErr);
    if (L) { ctx.font = FONT(22); ctx.fillStyle = L[1]; y += wrapText(ctx, NB.dSt === 'busy' ? 'Fetching the note...' : L[0], x, y, w, 30, 3) + 16; }
    NB.max = 0;
    if (d) {
      // the pictures, side by side at their own shape (as it began, as it ended)
      const shots = (d.shots || []).slice(0, 2);
      if (shots.length) {
        const pw = (w - 16) / 2;
        let ph = 0;
        shots.forEach((s, i) => { const bm = NB.pics[i], a = bm ? bm.height / bm.width : s && s.w && s.h ? s.h / s.w : 0.6; ph = Math.max(ph, Math.min(260, Math.round(pw * a))); });
        shots.forEach((s, i) => {
          const px = x + i * (pw + 16), bm = NB.pics[i];
          rr(ctx, px, y, pw, ph, 8); ctx.fillStyle = '#000'; ctx.fill();
          if (bm) {
            const k = Math.min(pw / bm.width, ph / bm.height), dw = bm.width * k, dh = bm.height * k;
            ctx.save(); rr(ctx, px, y, pw, ph, 8); ctx.clip(); ctx.drawImage(bm, px + (pw - dw) / 2, y + (ph - dh) / 2, dw, dh); ctx.restore();
          } else {
            ctx.font = FONT(19); ctx.fillStyle = MUTED; const e = NB.picErr[i];
            wrapText(ctx, e === 'busy' || !e ? 'Fetching the picture...' : 'No picture: ' + e + '.', px + 12, y + ph / 2 - 14, pw - 24, 26, 2);
          }
          ctx.font = FONT(19); ctx.fillStyle = MUTED; ctx.fillText(s && s.at === 'end' ? 'As it ended' : 'As it began', px, y + ph + 6);
        });
        y += ph + 40;
      }
      // Play / Stop, Mark done / Mark new, Delete (pressed again)
      const b3 = (w - 32) / 3, playing = !!(NB.au && !NB.au.paused), arm = nbArmed() && NB.arm === NB.id, hasAu = !!d.audio;
      button(S, 'notes:play', x, y, b3, 60, NB.auSt === 'busy' ? 'Fetching...' : playing ? 'Stop' : 'Play', hasAu && NB.auSt !== 'busy' ? () => notesPlay() : null, { px: 24, on: playing, tog: null });
      button(S, 'notes:mark', x + b3 + 16, y, b3, 60, NB.busy === 'mark' ? 'Saving...' : done ? 'Mark new' : 'Mark done', NB.busy ? null : () => notesMark(), { px: 23 });
      button(S, 'notes:del', x + 2 * (b3 + 16), y, b3, 60, NB.busy === 'del' ? 'Deleting...' : arm ? 'Press again' : 'Delete', NB.busy ? null : () => notesDelete(), { px: 23, color: arm ? AMBER : '#ff9b9b', on: arm, tog: null });
      y += 72;
      const au = !hasAu ? ['No sound' + (d.audioErr ? ': ' + d.audioErr : '') + '.', MUTED] : NB.auSt === 'err' ? ['Could not play it: ' + NB.auErr + '.', AMBER] :
        playing ? [HOST.audio.muted ? 'Playing, muted: the Sound button is off.' : 'Playing (' + nbMmss(src.dur) + ').', HOST.audio.muted ? AMBER : CYAN] : arm ? ['Press Delete again to delete this note for good.', AMBER] : NB.msg ? [NB.msg, MUTED] : null;
      if (au) { ctx.font = FONT(21); ctx.fillStyle = au[1]; ctx.fillText(fit(ctx, au[0], w), x, y); }
      y += 38;
      // the transcript (each piece with where it starts) and the pins, at a fixed size in a view that scrolls
      const tr = d.transcript, off = d.audio && typeof d.audio.off === 'number' ? d.audio.off : 0, { px, lh } = NOTESV;
      const segs = tr && tr.text ? (Array.isArray(tr.segments) && tr.segments.length ? tr.segments : [{ start: 0, text: tr.text }]) : [];
      const pins = (d.pins || []).slice().sort((a, b) => (a.t || 0) - (b.t || 0));
      const items = [['h', 'Transcript' + (tr && (tr.lang || tr.by) ? ' (' + [tr.lang, tr.by].filter(Boolean).join(', ') + ')' : '')]];
      if (segs.length) for (const s of segs) items.push(['s', nbMmss(s.start), String(s.text || '').trim()]);
      else items.push(['m', tr ? 'Nothing was heard.' : 'Not transcribed yet: on a laptop, ask Claude Code to transcribe note ' + d.id + '.']);
      if (pins.length) { items.push(['h', 'Pins']); for (const p of pins) items.push(['p', nbPinText(p, off)]); }
      ctx.font = FONT(px);
      const lines = (s, ww) => { let k = 0, cur = ''; for (const wd of String(s).split(/\s+/).filter(Boolean)) { const t = cur ? cur + ' ' + wd : wd; if (cur && ctx.measureText(t).width > ww) { k++; cur = wd; } else cur = t; } return Math.max(1, k + (cur ? 1 : 0)); };
      const tw = 70, iw = w - 20;
      let H = 0;
      for (const it of items) H += it[0] === 'h' ? 44 : (lines(it[0] === 's' ? it[2] : it[1], it[0] === 's' ? iw - tw : iw) * lh + 8);
      const max = Math.max(0, H - NOTESV.dh), vh = Math.min(NOTESV.dh, H + 4);
      NB.max = max; NB.sc = Math.max(0, Math.min(max, NB.sc || 0));
      const top = y;
      ctx.save(); ctx.beginPath(); ctx.rect(x - 4, top, w + 8, vh); ctx.clip();
      let yy = top - Math.round(NB.sc);
      for (const it of items) {
        if (it[0] === 'h') { yy += it === items[0] ? 0 : 8; ctx.font = FONT(22, 700); ctx.fillStyle = MUTED; ctx.fillText(it[1].toUpperCase(), x, yy); yy += it === items[0] ? 44 : 36; continue; }
        ctx.font = FONT(px);
        if (it[0] === 's') { ctx.fillStyle = CYAN; ctx.fillText(it[1], x, yy); ctx.fillStyle = INK; yy += wrapText(ctx, it[2] || '...', x + tw, yy, iw - tw, lh, 0) + 8; }
        else { ctx.fillStyle = it[0] === 'p' ? AMBER : MUTED; yy += wrapText(ctx, it[1], x, yy, iw, lh, 0) + 8; }
      }
      ctx.restore();
      if (max > 0) nbBar(ctx, x + w - 6, top, vh, H, NB.sc, max);
      y = top + vh + 12;
      if (max > 0) {
        const step = Math.round(NOTESV.dh * 0.7);
        button(S, 'notes:up', x, y, bw, 54, 'Up', NB.sc > 0 ? () => notesScroll(-step) : null, { px: 24 });
        button(S, 'notes:more', x + bw + 16, y, bw, 54, 'More', NB.sc < max ? () => notesScroll(step) : null, { px: 24 });
        y += 70;
      }
    }
    button(S, 'notes:list', x, y, bw, 62, 'Back to the list', () => notesClose(), { px: 24 });
    return y + 62 + 28;
  }
  function connLine() {
    if (C.local) return 'on this device';
    if (C.via === 'peer') {   // (peer to peer: who hosts it)
      if (C.status !== 'open') return C.status === 'refused' ? 'peer to peer · refused' : C.status === 'auth' ? 'peer to peer · waiting for the password' : C.takeover ? 'peer to peer · the host has gone: taking over' : 'peer to peer · connecting...';
      const h = C.members.find(m => m.host);
      return 'peer to peer · ' + (hosting() ? 'hosted here' : h ? 'hosted by ' + (h.name || 'someone') : 'connected');
    }
    return { open: 'connected', connecting: 'connecting...', refused: 'refused', off: 'not connected', auth: 'waiting for the relay\'s password',
      older: 'waiting for a device on an older version', newer: 'this device needs the update' }[C.status] || C.status;
  }
  // a room on this device: why (shown in the dialog and the headset's menu)
  const whyLocal = () => (C.peer === 'off' && !C.relay ? 'peer to peer is off and no relay is known' : C.peerFail ? 'neither a relay nor the peer-to-peer introduction server answered' : 'no relay was reached');
  // a name nobody in the room has (used: the members' names; not: this device's own): one of NAMES, else, with all forty
  // taken, one of them with three digits after it (the owner, 8 December 2026: "just in case we ever are more than 40
  // add random 3 numbers after the names"); '' if none was found
  const freeName = (used, not) => {
    const free = NAMES.filter(s => !used.has(s) && s !== not);
    if (free.length) return any(free);
    for (let i = 0; i < 50; i++) { const s = any(NAMES) + String(Math.floor(Math.random() * 1000)).padStart(3, '0'); if (!used.has(s) && s !== not) return s; }
    return '';
  };
  // a name not picked by the person (ownName '') that someone in the room longer already has: another one, free in the
  // room (v332; with all forty taken, one with three digits after it, v334). The relay's since orders the two, so only
  // one of them changes; a camera and the output page are named by their kind
  function nameFree() {
    if (ownName() || CAM.on || OUT.on) return;
    const me = C.members.find(x => x.id === C.id);
    if (!me || !C.members.some(x => x.id !== C.id && x.name === C.name && (x.since < me.since || (x.since === me.since && x.id < C.id)))) return;
    const s = freeName(new Set(C.members.map(x => x.name)));
    if (!s) return;
    const was = C.name; C.name = s;
    log('name free', { was, now: C.name });
    hello();
  }
  function setMe(o) {
    if (o.name) { C.name = String(o.name).slice(0, 32); put('collabName', C.name); }
    if (o.color) { C.color = o.color; put('collabColor', C.color); }
    hello(); changed();
  }
  // in the room with the others or elsewhere, kept for this room code (asked once in VR)
  function setHere(on) {
    C.hereSet = !!on; log('here', { here: C.hereSet });
    if (C.code && !benchIs(C.code)) { const H = heres(), keep = Object.keys(H).filter(k => k !== C.code).slice(-19); const o = {}; for (const k of keep) o[k] = H[k]; o[C.code] = C.hereSet; put('collabHere', J(o)); }   // (R1: never for the bench room)
    hello(); R.realign(); changed();
  }

  // notices: a small panel in front of you that closes by itself ("Lined up through the shared space", "Calibrate the room")
  const NOTE = { title: '', text: '', until: 0, sig: '' }, NOTES = [];
  function notice(title, text, ms, logTitle, quiet) {
    // (a soft chime from where it shows, a metre ahead; not again for the same notice within 2 s; quiet: none, as the room
    // joined by its place while its join sounds are off, placeTold)
    const t = performance.now();
    if (!quiet && HOST.session && HD.ok && !CAM.on && !(NOTE.title === title && t - (NOTE.at || -1e9) < 2000)) sfx('notice', new THREE.Vector3(0, -0.22, -1).applyQuaternion(HD.q).add(HD.p));
    NOTE.at = t;
    NOTE.title = title; NOTE.text = text || ''; NOTE.until = ms === 0 ? Infinity : t + (ms || 4500);
    NOTES.push({ title, text: NOTE.text }); if (NOTES.length > 8) NOTES.shift();   // (the last few, for tests; kept on this page only)
    log('notice', { title: logTitle || title });   // (a title that names a room says it as code only in the log)
  }
  function drawNote(head, hq) {
    const S = OV.note, on = performance.now() < NOTE.until && !!head && !CAM.on;   // (a camera's overlay says what it needs: camera mode)
    S.mesh.visible = on;
    if (!on) return;
    const sig = NOTE.title + NOTE.text;
    if (sig !== S.sig) {
      S.sig = sig;
      const ctx = S.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, S.w, S.h); ctx.textBaseline = 'top';
      rr(ctx, 0, 0, S.w, S.h, 24); ctx.fillStyle = 'rgba(8,15,28,0.94)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = CYAN; ctx.stroke();
      ctx.font = FONT(34, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, NOTE.title, S.w - 60), 30, 24);
      ctx.font = FONT(24); ctx.fillStyle = MUTED; wrapText(ctx, NOTE.text, 30, 76, S.w - 60, 31, 3);
      S.tex.needsUpdate = true;
    }
    // a metre ahead and a little below eye level, turned to you (eased, so it does not shake with your head)
    _v.set(0, -0.22, -1).applyQuaternion(hq).add(head);
    if (!S.placed) { S.mesh.position.copy(_v); S.placed = true; } else S.mesh.position.lerp(_v, 0.08);
    S.mesh.lookAt(head);
  }

  // ------------------------------------------------- circles asked first --
  // Circles asked first (askFirst, the room's setting): a press on another circle's card, ring or icon asks in a small
  // panel in front of you (the owner, 5 November 2026: "a small panel in front of you with the story's title in its
  // colour, Go in / Not now, gone after 10 s"): put there as it opens, about 0.9 m ahead and a little below your eyes,
  // turned to you, drawn over everything, pointed at by the ray or pressed by the right index fingertip. It goes after
  // ASK.ms, on Not now, when the menu opens, when the circle goes or you are in it, when the switch goes off or the session
  // ends. Go in does what walking into the circle does (choose 'walk', the swell, your presence there), for a story's
  // circle, an All stories circle and Back to the lobby (which ends your station); the story stays at its circle
  const ASK = { id: '', until: 0, ms: 10000, placed: false, poke: { armed: true, hov: null } };
  function askOpen(id) {
    const s = C.stById.get(id);
    if (!s || !HOST.session || !OV.ask || sameHolds('ask')) return;
    if (PNL.open) menuOpen(false, 'ask');   // (never both up: the question takes the menu's place)
    ASK.id = id; ASK.until = performance.now() + ASK.ms; ASK.placed = false; OV.ask.sig = ''; ASK.poke.armed = true;
    log('ask open', { st: id });
    sfx('notice', HD.ok ? new THREE.Vector3(0, -0.06, -0.9).applyQuaternion(HD.q).add(HD.p) : null);
  }
  function askClose(why) {
    if (!ASK.id) return;
    log('ask closed', { st: ASK.id, why });
    ASK.id = ''; ASK.poke.hov = null;
    if (OV.ask) { OV.ask.regions = []; OV.ask.sig = ''; OV.ask.mesh.visible = false; }
  }
  function askGo() {
    if (sameHolds('go in')) { askClose('one story'); return; }
    const s = C.stById.get(ASK.id);
    askClose('go');
    if (!s || !C.code) return;
    C.zone = s.id; C.cand = ''; C.lobbyArm = false;   // (standing in the lobby as you go in somewhere: not taken back there until you step out of it)
    if (R.hr) for (const o of C.st) if (o.id !== s.id && Math.hypot(o.x - R.hr.x, o.z - R.hr.z) < NEAR) C.stood.add(o.id);   // (nor into a circle walked into that you stand in)
    log('zone', { st: s.id, asked: true });
    choose(s.id, 'walk');
    sfx('enter');   // (as walking in: a gentle swell all round you)
  }
  function drawAsk() {
    const S = OV.ask, t = performance.now(), s = ASK.id ? C.stById.get(ASK.id) : null;
    if (ASK.id && (!s || t > ASK.until || !C.code || !askFor(s) || s.id === C.live)) askClose(!s ? 'gone' : t > ASK.until ? 'time' : s.id === C.live ? 'in it' : 'off');
    S.mesh.visible = !!ASK.id && (ASK.placed || HD.ok);
    if (!S.mesh.visible) return;
    const m = meta(lookKey(s)) || {}, left = Math.max(1, Math.ceil((ASK.until - t) / 1000)), title = stTitle(s);
    const sig = [s.id, title, S.hover, left].join('|');
    if (sig !== S.sig) {
      S.sig = sig;
      const ctx = S.ctx, W = S.w, col = m.col || CYAN;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, S.h); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
      S.regions = [];
      rr(ctx, 3, 3, W - 6, S.h - 6, 24); ctx.fillStyle = 'rgba(8,15,28,0.95)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
      ctx.font = FONT(22, 700); ctx.fillStyle = col; ctx.fillText(fit(ctx, String(m.kick || '').toUpperCase(), W - 60), 30, 26);
      ctx.font = FONT(40, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, title, W - 60), 30, 58);
      ctx.font = FONT(22); ctx.fillStyle = MUTED;
      ctx.fillText(fit(ctx, s.kind === LOBBY_ST ? 'Leave your story and see every circle again?' : s.kind === ALL ? 'Go into this circle and choose a story there?' :
        'Go into this circle? Its story plays where the circle is.', W - 60), 30, 114);
      const bw = (W - 60 - 16) / 2;
      button(S, 'ask:go', 30, 156, bw, 76, 'Go in', askGo, { primary: true, px: 30, tog: null });
      button(S, 'ask:not', 30 + bw + 16, 156, bw, 76, 'Not now', () => askClose('not now'), { px: 28, tog: null });
      ctx.font = FONT(19); ctx.fillStyle = FAINT; ctx.fillText(`Closes by itself in ${left} s`, 30, 250);
      S.tex.needsUpdate = true;
    }
    // put there as it opens (it does not follow the head: the ray lands where it aims), turned to you
    if (!ASK.placed && HD.ok) {
      _v.set(0, 0, -1).applyQuaternion(HD.q); _v.y = 0;
      if (_v.lengthSq() < 1e-6) _v.set(0, 0, -1);
      _v.normalize().multiplyScalar(0.9).add(HD.p); _v.y -= 0.06;
      S.mesh.position.copy(_v); S.mesh.lookAt(HD.p); ASK.placed = true;
    }
  }
  // the right index fingertip presses its buttons as it does the menu's (within 1.5 cm of the panel over one, again once
  // pulled back 3 cm; a pinch on the ray at the same button within 0.7 s counts once with it)
  // (the check by eye's panel, below, the same way)
  const pokeAsk = () => pokeSheet(OV.ask, ASK.poke, 'ask');
  function pokeSheet(S, P, what) {
    if (!POKE.ok || !S || !S.mesh.visible) { P.armed = true; P.hov = null; return; }
    const lp = S.mesh.worldToLocal(_v2.copy(POKE.tip)), u = lp.x / S.mw + 0.5, v = 0.5 - lp.y / (S.mw * S.h / S.w), dz = lp.z;
    const on = u >= 0 && u <= 1 && v >= 0 && v <= 1, r = on && dz > -0.03 && dz < 0.05 ? S.at(u * S.w, v * S.vis) : null;
    if (r && r.fn && r.id !== P.hov) sfx('hover', POKE.tip);
    P.hov = r ? r.id : null;
    if (dz > 0.03 || (!on && dz > 0)) P.armed = true;
    else if (P.armed && dz < 0.015 && r && r.fn) { P.armed = false; if (!twice(r.id, 'finger')) { log(what, { id: r.id, by: 'finger' }); const n = sfxN(); r.fn(); S.sig = ''; pressSound(r, n, POKE.tip); } }
  }

  // ------------------------------------------------------ the check by eye --
  // The check by eye (v119; the owner, 6 November 2026: "At the beginning of every session and on wakeup etc we need an
  // alignment flow where it shows the two marks and where it thinks they are in the room and ask the user to align again
  // when they are not there"; "it should run anytime there could be misalignment"). In AR, in a room whose two spots are
  // known (roomMk), whenever the alignment may have slipped (eyeWant: the session's start once lined up by the spots,
  // waking, a reset of the floor, Re-align, the spots' anchors lost or found again, the room's frame jumping by more than
  // 5 cm or 2 degrees or taken from elsewhere), the orange crosses show where this headset puts the two spots and a small
  // panel in front asks: Are both crosses on your spots? Yes stands as a check (GD.ok, how 'e': the startup flow is done,
  // the pages' list says checked by eye); No opens the room setup guide at Line up, to calibrate on the spots (GD.red,
  // spot 'e'). A burst of reasons asks once: EYEQ.quiet ms after the last, at most EYEQ.most ms after the first. Never while
  // calibrating or checking, nor over the menu or the circles question, nor while re-aligning (it waits, and comes back
  // when they are done); a check made since (Check at A or B, with someone) answers it. Its opening by itself follows the
  // guide's (autoGuide). A headset elsewhere, in VR, in a room on this device or one without spots: nothing
  const EYEQ = { due: 0, first: 0, why: '', since: 0, ask: false, placed: false, quiet: 3000, most: 10000, s: null, code: '', poke: { armed: true, hov: null } };
  const EYEQ_WHY = { start: 'A new session.', spots: 'The room has its spots now.', wake: 'The headset was off or asleep.', reset: 'The headset moved its floor.',
    realign: 'Re-aligned.', lost: 'The spots\' anchors were lost.', found: 'The spots\' anchors were found again.', frame: 'The room moved in this headset.',
    staff: 'The room\'s staff asked you to check.' };   // (staff: asked from a page, askIn below)
  const eyeRoom = () => !!(R.session && C.code && !C.local && kind() === 'ar' && here());
  const eyeCan = () => !!(eyeRoom() && C.welcomed && R.aligned && R.frame && roomMk());
  // a reason to ask (why): the question comes once things settle
  function eyeWant(why) {
    if (!eyeRoom()) return;
    const t = performance.now();
    if (!EYEQ.due) { EYEQ.first = t; if (!EYEQ.ask) EYEQ.since = now(); }
    if (!EYEQ.ask && (!EYEQ.due || why === 'start')) EYEQ.why = why;   // (the first reason of a burst says why; a new session's says it best)
    EYEQ.due = t + EYEQ.quiet;
    log('eye wanted', { why });
  }
  // on show now: asked, and nothing else in the way
  // (asked by the room's staff, askIn: also where tests turn its opening by itself off, autoGuide(false))
  const eyeShown = () => !!(EYEQ.ask && (GD.auto || EYEQ.why === 'staff') && eyeCan() && !R.calib && !R.again && !tipMode() && !PNL.open && !ASK.id && OV.root && OV.root.visible);
  function eyeStep(t) {
    if (EYEQ.s !== R.session || EYEQ.code !== C.code) Object.assign(EYEQ, { s: R.session, code: C.code, due: 0, ask: false, why: '', placed: false });
    if (!eyeRoom()) { EYEQ.due = 0; EYEQ.ask = false; return; }
    if (EYEQ.due && (t >= EYEQ.due || t - EYEQ.first >= EYEQ.most)) { EYEQ.due = 0; if (!EYEQ.ask) EYEQ.chimed = false; EYEQ.ask = true; log('eye asks', { why: EYEQ.why }); }
    if (!EYEQ.ask) return;
    // answered meanwhile by a check made since it was asked for, or the room has no spots (lined up, none known): not asked
    if (GD.ok && GD.ok.at >= EYEQ.since) { EYEQ.ask = false; log('eye answered', { by: GD.ok.how }); staffEye('yes'); return; }
    if (R.aligned && R.frame && !roomMk()) { EYEQ.ask = false; log('eye dropped', { why: 'no spots' }); staffEye('dropped', 'spots'); }
  }
  function eyeYes() {
    EYEQ.ask = false; EYEQ.due = 0;
    CK.res = null; CK.mine = null;   // (by eye now: an older distance would say otherwise)
    log('eye', { said: 'yes', why: EYEQ.why });
    checkDone('e', 0);
    notice('Checked by eye', 'Both crosses on the spots: the room is lined up here.', 3500);
    staffEye('yes');
    changed();
  }
  function eyeNo() {
    EYEQ.ask = false; EYEQ.due = 0;
    log('eye', { said: 'no', why: EYEQ.why });
    GD.ok = null; GD.red = { spot: 'e', d: 0 };
    guideOpen(1, 'eye');   // (Line up: calibrate on the room's two spots)
    staffEye('no');
    changed();
  }
  // ------------------------------------------------- asked from the laptop --
  // Asked from the laptop (L1, 8 December 2026; the owner: "Live events we could take screenshots of the lineup via adb ...
  // or even better send to he headset in ar and ask for realignment"): a page in developer mode asks one headset, by its id,
  // to check by eye ('check') or to line up again ('realign'): q.ask { to, how, n, at }, a one-off message as q.frame and
  // q.check are, nothing stored (no FORMAT change). Only a headset in its XR session takes it (pages, phones, cameras and
  // the output page ignore it), never in bench mode or during the performance run (defHeld, as the room's reset), at most
  // one every SQ.gap ms (one sooner is ignored; a newer one after that replaces one not answered yet). 'check': the check
  // by eye at once, why 'staff'; where it cannot be asked (not lined up, VR, no spots) the room setup guide opens at the page
  // that fits (Line up, or Not lined up?) with a note why. 'realign': never done by itself on a worn headset: a question in
  // front of the wearer first (Re-align, Later); Re-align is the menu's realignNow, which asks by eye afterwards (its answer
  // then becomes this ask's). A question that cannot show yet (the menu open, a calibration, the circles' question) waits,
  // SQ.wait ms at most from its coming, then is dropped. What became of it rides on presence (lu, luOut: qn and qt, qh while
  // it is open, else qa, qw and qe), for the pages' list (guideList). Only the page's buttons need developer mode: any member
  // of the room could send one by hand (the room is trusted, as with q.frame and q.check); SQ.gap bounds how often it shows
  const SQ = { gap: 10000, wait: 60000, got: 0, cur: null, last: null, follow: 0, s: null, code: '' };
  // a headset in its session (a Quest's page outside one, a phone, a camera and the output page are not)
  const askable = () => !!(R.session && HOST.session && headsetDev());
  function askIn(v, by) {
    if (!v || typeof v !== 'object' || v.to !== C.id || typeof by !== 'string' || !by || by === C.id || (v.how !== 'check' && v.how !== 'realign') || !Number.isFinite(v.n)) return;
    const t = performance.now(), held = defHeld();
    if (!askable()) { log('asked: not here', { how: v.how, why: 'not a headset in a session' }); return; }
    if (held) { log('asked: not here', { how: v.how, why: held }); return; }
    if (SQ.got && t - SQ.got < SQ.gap) { log('asked: too soon', { how: v.how, s: Math.round((t - SQ.got) / 1000) }); return; }
    staffSync();
    if (SQ.cur) staffEnd('dropped', 'replaced', v.how === 'check' && SQ.cur.q === 'eye');   // (a check by eye on show stays for the newer check)
    SQ.got = t; SQ.follow = 0;
    SQ.cur = { n: Math.round(v.n), by, how: v.how, at: Number.isFinite(v.at) ? Math.round(v.at) : Math.round(now()), t, shown: 0, q: v.how === 'realign' ? 'realign' : '', chimed: false };
    log('asked', { how: v.how, by });
    staffStep(t);
    changed();
  }
  // the staff's Re-align question on show now: nothing else in front of the wearer, nor the check by eye
  const staffShown = () => !!(SQ.cur && SQ.cur.q === 'realign' && askable() && OV.root && OV.root.visible && !eyeShown() && !R.calib && !R.again && !tipMode() &&
    !PNL.open && !PNL.kp && !ASK.id && !askHere());
  // each frame in a session: the check asked, a guide opened, a question that waited too long dropped
  // (a new session or room: nothing asked in the last one is said or followed any more)
  function staffSync() { if (SQ.s !== R.session || SQ.code !== C.code) { SQ.s = R.session; SQ.code = C.code; SQ.follow = 0; SQ.cur = null; SQ.last = null; } }
  function staffStep(t) {
    staffSync();
    const Q = SQ.cur;
    if (!Q) return;
    if (!askable() || defHeld()) { staffEnd('dropped', defHeld() ? 'held' : 'session'); return; }
    if (Q.how === 'check' && !Q.q) {
      if (eyeCan()) {   // (the check by eye now, whatever asked before it: the staff's why)
        if (!EYEQ.ask) { EYEQ.chimed = false; EYEQ.placed = false; }
        Object.assign(EYEQ, { ask: true, due: 0, why: 'staff', since: now() });
        Q.q = 'eye'; log('eye asks', { why: 'staff' });
      } else if (!guideOn()) { if (!askHere() || t - Q.t > SQ.wait) staffEnd('dropped', askHere() ? 'waited' : 'away'); return; }   // (elsewhere, or not answered in this room or elsewhere yet)
      else if (C.welcomed && !PNL.open && !PNL.kp && !R.calib && !tipMode() && !ASK.id && !eyeShown() && OV.root && OV.root.visible) {
        // (the page: Check where it is lined up by the room's spots, as the startup flow goes on there; else Line up, or Not
        // lined up? where the room has no spots and this headset is not lined up)
        const w = kind() !== 'ar' ? 'vr' : !(R.aligned && R.frame) ? 'lined' : 'spots', k = lineCase() === 'check' ? 2 : lineUp().k === 'ok' || roomSpots() ? 1 : 3;
        notice('The staff asked you to check', { vr: 'In VR there are no crosses to check by eye: check as this page says.', lined: 'This headset is not lined up with the room yet: line up first, as this page says.',
          spots: 'This room has no spots to check against yet: this page says what to do.' }[w], 9000);
        guideOpen(k, 'staff');
        staffEnd('guide', w);
        return;
      }
    }
    if (!Q.shown && (Q.q === 'eye' ? eyeShown() : Q.q === 'realign' && staffShown())) Q.shown = t;
    if (!Q.shown && t - Q.t > SQ.wait) staffEnd('dropped', 'waited');
  }
  // the open ask ends: a = yes, no, later, guide (opened in its place), realigned, dropped (w: why, a short word); keep: a
  // check by eye on show is not taken back (a newer check takes it over)
  function staffEnd(a, w, keep) {
    const Q = SQ.cur;
    if (!Q) return;
    SQ.cur = null;
    SQ.last = { n: Q.n, a, w: w || '', at: Q.at, e: Math.round(now()) };   // (at: when it was sent; e: when it ended, the relay's time)
    if (Q.q === 'eye' && EYEQ.ask && EYEQ.why === 'staff' && a !== 'yes' && a !== 'no' && !keep) { EYEQ.ask = false; EYEQ.due = 0; }   // (dropped: not asked any more)
    log('asked: answer', { how: Q.how, a, w: w || '' });
    if (OV.eye && OV.eye.mode === 'staff') OV.eye.sig = '';
    changed();
  }
  // the check by eye answered (eyeYes, eyeNo, a check made since, no spots): the open check's answer, or once Re-align was
  // pressed for the staff, its answer by eye
  function staffEye(a, w) {
    if (SQ.cur && SQ.cur.q === 'eye') { staffEnd(a, w); return; }
    if (SQ.follow && SQ.last && SQ.last.n === SQ.follow && (a === 'yes' || a === 'no')) { SQ.last.a = a; SQ.last.e = Math.round(now()); SQ.follow = 0; log('asked: answer', { how: 'realign', a }); changed(); }
  }
  function staffRealign() {
    const Q = SQ.cur;
    if (!Q || Q.q !== 'realign') return;
    staffEnd('realigned');
    SQ.follow = Q.n;   // (realignNow asks by eye once it has re-aligned: that answer is the staff's)
    realignNow();
  }
  // the Re-align question on the check by eye's panel (drawEye, mode 'staff')
  function staffSheet(S, ctx, W) {
    ctx.font = FONT(22, 700); ctx.fillStyle = CYAN; ctx.fillText('THE ROOM\'S STAFF', 30, 24);
    ctx.font = FONT(34, 700); ctx.fillStyle = INK; const th = wrapText(ctx, 'The staff would like to line you up again', 30, 58, W - 60, 40, 2);
    ctx.font = FONT(20); ctx.fillStyle = MUTED; wrapText(ctx, 'Re-align takes a few seconds; then check that the orange crosses are on your spots.', 30, Math.min(140, 58 + th + 8), W - 60, 24, 2);
    const bw = (W - 60 - 16) / 2;
    button(S, 'eye:realign', 30, 192, bw, 72, 'Re-align', staffRealign, { primary: true, px: 30, tog: null });
    button(S, 'eye:later', 30 + bw + 16, 192, bw, 72, 'Later', () => staffEnd('later'), { px: 28, tog: null });
  }
  // what goes out with presence (luOut): qn the last ask's number (0: none yet; an older app sends no qn) and qt when it
  // was sent (the relay's time: a page tells another page's ask from its own ignored one by it); while it is open qh (c
  // check, r realign); once it ended qa, qw and qe (when it ended, the relay's time: the pages say how long ago); cm and
  // cb: how far the shared space puts another headset's calibration from this one's (compare, R.cmp), in cm, and whose
  function staffOut(o) {
    const Q = SQ.cur, L = SQ.last;
    o.qn = Q ? Q.n : L ? L.n : 0;
    if (Q) { o.qh = Q.how === 'realign' ? 'r' : 'c'; o.qt = Q.at; } else if (L) { o.qt = L.at; o.qa = L.a; if (L.w) o.qw = L.w; o.qe = L.e; }
    if (R.cmp && Number.isFinite(R.cmp.d)) { o.cm = Math.round(R.cmp.d * 100); o.cb = R.cmp.by; }
    return o;
  }
  // (the same panel asks the staff's Re-align question, askIn, when the check by eye is not on show: mode 'staff')
  function drawEye() {
    const S = OV.eye, eye = eyeShown(), staff = !eye && staffShown(), mode = eye ? 'eye' : staff ? 'staff' : '';
    if (!mode) { if (S.mesh.visible) { S.mesh.visible = false; S.regions = []; S.sig = ''; } EYEQ.placed = false; S.mode = ''; eyeArrows(false); return; }
    if (S.mode !== mode) { S.mode = mode; EYEQ.placed = false; }   // (the other question: put in front again)
    const sig = staff ? 'staff|' + S.hover : [EYEQ.why, S.hover, MKL.L.join('')].join('|');
    if (sig !== S.sig) {
      S.sig = sig;
      const ctx = S.ctx, W = S.w;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, S.h); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
      S.regions = [];
      rr(ctx, 3, 3, W - 6, S.h - 6, 24); ctx.fillStyle = 'rgba(8,15,28,0.95)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = staff ? CYAN : AMBER; ctx.stroke();
      if (staff) staffSheet(S, ctx, W); else {
      ctx.font = FONT(22, 700); ctx.fillStyle = AMBER; ctx.fillText('CHECK BY EYE', 30, 26);
      ctx.font = FONT(38, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, 'Are both crosses on your spots?', W - 60), 30, 58);
      ctx.font = FONT(20); ctx.fillStyle = MUTED;
      wrapText(ctx, (EYEQ_WHY[EYEQ.why] || '') + ` Follow the arrows to the two orange crosses: where this headset puts spot ${MKL.L[0]} and spot ${MKL.L[1]} on the floor.`, 30, 106, W - 60, 24, 3);
      const bw = (W - 60 - 16) / 2;
      button(S, 'eye:yes', 30, 186, bw, 72, 'Yes', eyeYes, { primary: true, px: 30, tog: null });
      button(S, 'eye:no', 30 + bw + 16, 186, bw, 72, 'No, calibrate again', eyeNo, { px: 26, tog: null });
      }
      S.tex.needsUpdate = true;
    }
    // put there as it shows, a little nearer than the circles' question and at eye height (the spots are lower down: on
    // the floor); put there again once your head has turned well away from it or you walked off
    if (EYEQ.placed && HD.ok) {
      _v.copy(S.mesh.position).sub(HD.p); const dist = Math.hypot(_v.x, _v.z);
      _v2.set(0, 0, -1).applyQuaternion(HD.q);
      if (dist > 1.6 || Math.abs(Math.atan2(_v.x * _v2.z - _v.z * _v2.x, _v.x * _v2.x + _v.z * _v2.z)) > 0.9) EYEQ.placed = false;
    }
    if (!EYEQ.placed && HD.ok) {
      _v.set(0, 0, -1).applyQuaternion(HD.q); _v.y = 0;
      if (_v.lengthSq() < 1e-6) _v.set(0, 0, -1);
      _v.normalize().multiplyScalar(0.85).add(HD.p); _v.y += 0.02;
      S.mesh.position.copy(_v); S.mesh.lookAt(HD.p); EYEQ.placed = true;
      if (staff) { if (SQ.cur && !SQ.cur.chimed) { SQ.cur.chimed = true; sfx('notice', S.mesh.position); log('asked: shown', { how: SQ.cur.how }); } }
      else if (!EYEQ.chimed) { EYEQ.chimed = true; sfx('notice', S.mesh.position); log('eye shown', { why: EYEQ.why }); }   // (once a question, not again as it moves back in front)
    }
    S.mesh.visible = EYEQ.placed;
    eyeArrows(eye && EYEQ.placed && HD.ok);
  }
  // Where the crosses are (v130; the owner, 10 November 2026: "When asking people if they are aligned with the crosses,
  // highlight the crosses and add some arrow or something that points towards where it believes they are so that they see
  // better where they should be"). Only while the question shows: each cross lit (larger, brighter, a slow pulse), a thin
  // beam of light EH.beam m straight up from it and its letter over the beam (drawMarks: in the room, over everything, as
  // the crosses are), and under the question an arrow per spot pointing at its cross from where the arrow floats, its
  // letter and distance along the floor under it (A 2.3 m); a cross behind you gets a U-turn arrow, the way to turn round
  // (and behind you in its words). Built once (eyeHintBuild); each frame only places them (a label is drawn again when its
  // words change); hidden as the question goes
  const EH = { built: false, lit: false, beam: 1.2, spots: [], arrows: [], g: null, col: new THREE.Color(), b: new THREE.Vector3(), d: new THREE.Vector3() };
  const EH_LIT = 0xfff2c4, _ehLit = new THREE.Color(EH_LIT);
  function ehTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); return new THREE.CanvasTexture(cv); }
  function eyeHintBuild() {
    if (EH.built || !OV.marks) return;
    EH.built = true;
    const over = o => { o.renderOrder = 53; return o; };   // (as the crosses: over the scene, under the menu and the sheets)
    // the beam fades upwards (a cylinder's texture runs from its foot, v 0, to its top, v 1; a canvas's top row is v 1)
    const fade = ehTex(4, 64, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
    const mat = o => new THREE.MeshBasicMaterial(Object.assign({ map: fade, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }, o));   // (not added light: over passthrough, cleared to nothing, that hardly shows)
    for (const k of ['A', 'B']) {
      const g = new THREE.Group(); g.visible = false;
      const core = over(new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, EH.beam, 8, 1, true).translate(0, EH.beam / 2, 0), mat({ color: EH_LIT })));
      const glow = over(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, EH.beam, 12, 1, true).translate(0, EH.beam / 2, 0), mat({ color: MARK, opacity: 0.3 })));
      const lt = ehTex(128, 128, () => {});
      const letter = over(new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, transparent: true, depthTest: false, depthWrite: false })));
      letter.scale.set(0.16, 0.16, 1); letter.position.y = EH.beam + 0.1;
      g.add(glow, core, letter);
      OV.marks.add(g);
      const o = { k, g, core, glow, letter, lt, ch: '', cross: k === 'A' ? OV.crossA : OV.crossB };
      ehLetter(o, k);
      EH.spots.push(o);
    }
    // the arrows (in the scene, as the question is): straight, along +z, and a U-turn in the plane facing you (going up on
    // the right, over and down on the left: turn left; mirrored, turn right)
    EH.g = new THREE.Group(); EH.g.visible = false; OV.root.add(EH.g);
    const am = new THREE.MeshBasicMaterial({ color: 0xffc65a, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    const top = o => { o.renderOrder = 55; return o; };
    for (const k of ['A', 'B']) {
      const g = new THREE.Group(), dir = new THREE.Group(), round = new THREE.Group();
      dir.add(top(new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.07, 10).rotateX(Math.PI / 2).translate(0, 0, -0.02), am)),
        top(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.045, 14).rotateX(Math.PI / 2).translate(0, 0, 0.0375), am)));
      round.add(top(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.007, 6, 24, Math.PI), am)),
        top(new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.04, 14).rotateZ(Math.PI).translate(-0.035, -0.015, 0), am)));
      const label = sheet(380, 84, 0.18, 55);
      g.add(dir, round, label.mesh);
      EH.g.add(g);
      EH.arrows.push({ k, g, dir, round, label, text: '', behind: false, side: 0, d: 0, x: 0 });
    }
  }
  // a beam's letter drawn (v131: the area's, C or D, as well as A or B)
  function ehLetter(o, ch) {
    if (o.ch === ch) return;
    o.ch = ch;
    const cv = o.lt.image, ctx = cv.getContext('2d'), w = cv.width;
    ctx.clearRect(0, 0, w, w);
    ctx.beginPath(); ctx.arc(w / 2, w / 2, w / 2 - 6, 0, Math.PI * 2); ctx.fillStyle = '#ffb43b'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff2c4'; ctx.stroke();
    ctx.font = FONT(84, 700); ctx.fillStyle = '#10182a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, w / 2, w / 2 + 4);
    o.lt.needsUpdate = true;
  }
  // the crosses lit, a beam and a letter on each (on), or as they were (from drawMarks: the crosses placed this frame)
  function eyeSpots(on, t) {
    if (on) eyeHintBuild();
    if (!EH.built) return;
    if (!on) {
      if (EH.lit) { EH.lit = false; for (const o of EH.spots) { o.g.visible = false; o.cross.scale.setScalar(1); o.cross.children[0].material.color.setHex(MARK); } }
      return;
    }
    EH.lit = true;
    const k = 0.5 + 0.5 * Math.sin(t / 1600 * 2 * Math.PI);   // (a slow pulse: 1.6 s)
    EH.col.setHex(MARK).lerp(_ehLit, 0.3 + 0.45 * k);
    for (const o of EH.spots) {
      ehLetter(o, MKL.L[o.k === 'A' ? 0 : 1]);
      o.g.visible = true; o.g.position.copy(o.cross.position);
      o.cross.scale.setScalar(1.6 + 0.35 * k); o.cross.children[0].material.color.copy(EH.col);
      o.core.material.opacity = 0.75 + 0.25 * k; o.glow.material.opacity = 0.2 + 0.15 * k;
    }
  }
  // the arrows under the question (on), or none
  function eyeArrows(on) {
    if (!EH.g) return;
    EH.g.visible = !!(on && OV.marks.visible && EH.lit);
    if (!EH.g.visible) return;
    const S = OV.eye, fw = EH.d.set(0, 0, -1).applyQuaternion(HD.q);
    const hy = Math.atan2(-fw.x, -fw.z);
    for (const a of EH.arrows) {
      const c = (a.k === 'A' ? OV.crossA : OV.crossB).position;
      a.c = (a.c || new THREE.Vector3()).copy(c).applyMatrix4(OV.room.matrix);   // (the cross in the scene)
      const dx = a.c.x - HD.p.x, dz = a.c.z - HD.p.z;
      a.d = Math.hypot(dx, dz);
      let rel = Math.atan2(-dx, -dz) - hy;   // (where it lies from the way you face: left is positive)
      rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      a.behind = Math.abs(rel) > (a.behind ? 1.66 : 1.92);   // (behind you past 110 degrees, in front again within 95)
      a.side = rel > 0 ? 1 : -1; a.x = rel;
    }
    // the one further to the left on the left, so the two never cross
    const [L, R] = EH.arrows[0].x >= EH.arrows[1].x ? EH.arrows : [EH.arrows[1], EH.arrows[0]];
    for (const [a, sx] of [[L, -0.1], [R, 0.1]]) {
      a.g.position.set(sx, -0.155, 0).applyQuaternion(S.mesh.quaternion).add(S.mesh.position);
      a.g.quaternion.identity();
      a.dir.visible = !a.behind; a.round.visible = a.behind;
      if (a.behind) { a.round.quaternion.copy(S.mesh.quaternion); a.round.scale.set(a.side > 0 ? 1 : -1, 1, 1); }
      else a.dir.quaternion.setFromUnitVectors(_Z, EH.b.copy(a.c).sub(a.g.position).normalize());
      a.label.mesh.position.set(0, -0.095, 0).applyQuaternion(S.mesh.quaternion); a.label.mesh.quaternion.copy(S.mesh.quaternion);
      const text = MKL.L[a.k === 'A' ? 0 : 1] + ' ' + (a.d < 0.3 ? 'here' : a.d.toFixed(1) + ' m') + (a.behind ? ', behind you' : '');
      if (text !== a.text) {
        a.text = text;
        const L2 = a.label, ctx = L2.ctx;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, L2.w, L2.h);
        rr(ctx, 3, 3, L2.w - 6, L2.h - 6, 20); ctx.fillStyle = 'rgba(8,15,28,0.9)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = AMBER; ctx.stroke();
        let px = 36;
        do ctx.font = FONT(px, 700); while (ctx.measureText(text).width > L2.w - 30 && --px > 24);   // (smaller for a longer line: behind you)
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(fit(ctx, text, L2.w - 30), L2.w / 2, L2.h / 2 + 2);
        L2.tex.needsUpdate = true;
      }
    }
  }
  // for tests: what shows now, in the story's scene (world) coordinates (top refreshes its own matrices: the tick no longer
  // walks what is hidden, v253)
  function eyeHint() {
    const w = o => o.getWorldPosition(new THREE.Vector3()).toArray(), on = !!(EH.built && EH.lit && OV.marks.visible);
    return { on, arrowsOn: !!(EH.g && EH.g.visible), head: HD.p.toArray(),
      spots: EH.spots.map(o => ({ k: o.k, ch: o.ch, vis: on && o.g.visible, cross: w(o.cross), foot: w(o.g), top: (o.core.updateWorldMatrix(true, false), o.core.localToWorld(new THREE.Vector3(0, EH.beam, 0))).toArray(), letter: w(o.letter),
        scale: o.cross.scale.x, col: o.cross.children[0].material.color.getHexString(), top0: !o.core.material.depthTest && !o.letter.material.depthTest })),
      arrows: EH.arrows.map(a => ({ k: a.k, vis: !!(EH.g && EH.g.visible), at: w(a.g), d: a.dir.getWorldDirection(new THREE.Vector3()).toArray(), round: a.behind, side: a.side,
        roundVis: a.round.visible, dirVis: a.dir.visible, text: a.text, dist: a.d })) };
  }

