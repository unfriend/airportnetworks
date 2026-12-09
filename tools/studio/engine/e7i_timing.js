//#from e3_story
// ============================================================ A STORY'S TIMING ==
// (step 16, slice P1-9; tools/engine/SPEC.md, "The timeline as data"; docs/agents/studio.md, "A story's timing in the lane
// view") The owner, 6 December 2026, of a story's timeline: "might be good if its a studio sequence if possible". A story
// whose timeline is data (src/timeline.json, pasted into its main.js as TIMELINE) is retimed here, in the lane view, as a
// sequence: its copy on the relay (Copies of stories, Timing; a page only) opens with the story's events, a lane each set,
// param, the camera, the labels, the panel and the sound; drags, nudges, Alt copies, Delete and the event's time and
// length fields edit them (Undo and Redo this page's), and Save writes them into the copy's arrangement as its timeline
// ({ v: 1, from: the story's TIMELINE.fp, ev }), which every device that plays the copy builds in place of the story's own
// (tlApply), and tools/engine/bake.mjs writes back into the story's src/timeline.json. The copy is never opened as a scene
// (two editors would write one layout: tools/studio/engine/e4_files.js): its arrangement is read afresh and written back
// through the shell (HOST.arrange.read, save) with only its timeline changed, as the story's own editor writes it. Only
// the story's kinds come into it (no studio item, behaviour, trigger cube or sound item: they cannot go back into a story).
//#use TL_KINDS tlNorm
const TLS = { open: false, name: '', key: '', title: '', own: null, ev: [], hist: [], pos: 0, saved: '', busy: '', note: '', u: 0, q: null, gen: 0 };
const TL_HIST = 200;
// the story's TIMELINE as its main.js holds it (the build's line: tools/engine/timeline.mjs pasteText), or null: the file
// the site serves now, past every cache (as HOST.load's fresh fetch; sw.js asks the network for a fresh=), so the copy's
// from is the fingerprint every device that opens the story next takes, never an older main.js a cache still held. With
// it, where a timeline holds the narration's timing (TIMELINE.narration), its spoken lines (voice: tlVoice)
async function tlOwn(key) {
  const r = await fetch('packages/' + encodeURIComponent(key) + '/main.js?fresh=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('the story\'s main.js could not be read (HTTP ' + r.status + ')');
  const text = await r.text(), m = /^const TIMELINE = (\{.*\});$/m.exec(text);
  if (!m) return null;
  const T = JSON.parse(m[1]);
  if (!(T && Array.isArray(T.ev) && Array.isArray(T.chapters) && typeof T.fp === 'string')) return null;
  T.voice = tlVoice(T, text);
  return T;
}
// the end of a ${...} that opens at i (s[i] '$', s[i + 1] '{'): its closing brace, past the quoted strings and template
// literals inside it (a nested `...${...}...` too, whose braces and tags are its own); s.length when it never closes
function tlSkip(s, i) {
  let d = 0;
  for (let j = i + 1; j < s.length; j++) {
    const ch = s[j];
    if (ch === '\'' || ch === '"') { for (j++; j < s.length && s[j] !== ch; j++) if (s[j] === '\\') j++; }
    else if (ch === '`') { for (j++; j < s.length && s[j] !== '`'; j++) { if (s[j] === '\\') j++; else if (s[j] === '$' && s[j + 1] === '{') j = tlSkip(s, j); } }
    else if (ch === '{') d++;
    else if (ch === '}' && !--d) return j;
  }
  return s.length;
}
// where the element whose opening tag ends at from closes (the index of its </tag>), past each ${...} (tlSkip: a template in
// it may hold that tag) and each element of the same name inside it; -1 when it never does
function tlEnd(T, from, tag) {
  const close = '</' + tag + '>', open = new RegExp('^<' + tag + '[\\s>/]');
  for (let j = from, d = 0; j < T.length; j++) {
    if (T[j] === '$' && T[j + 1] === '{') { j = tlSkip(T, j); continue; }
    if (T[j] !== '<') continue;
    if (T.startsWith(close, j)) { if (!d--) return j; }
    else if (open.test(T.slice(j, j + tag.length + 2))) d++;
  }
  return -1;
}
// (the airports pilot, 7 December 2026; tools/engine/SPEC.md, "The narration as data") a story's spoken lines in its main.js:
// each panel line (data-line="<name>") with the voice's words, its data-say where it has one (an empty one: not read), else
// its own text, without its tags, buttons and small print (.credits, which narrate.mjs never reads); what the story works out
// as it loads (${...}) shown as …, and a line with no word left (a bar chart, a number) left out. name -> words. These are
// the words narrate.mjs would read, not a transcript: a human recording (airports') says them in its own way
const tlPlain = s => {
  let o = '';
  for (let i = 0; i < s.length;) {
    if (s[i] === '$' && s[i + 1] === '{') { o += '…'; i = tlSkip(s, i) + 1; } else o += s[i++];
  }
  return o.replace(/<[^>]*>/g, ' ').replace(/\\(['"`])/g, '$1').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, '\'')
    .replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([,.;:!?%])/g, '$1').trim();
};
// (F6, 8 December 2026) names: the timeline's line names, for a line whose data-line a helper writes (data-line="${line}":
// the templates' step(), legendHTML's legend lines), whose words tlArgs finds by its name instead
function tlSay(text, names) {
  const out = new Map(), seen = new Set(), T = tlText(String(text));
  for (const m of T.matchAll(/<([a-zA-Z][\w-]*)\b([^<>]*?)\sdata-line="([\w.-]+)"([^<>]*)>/g)) {
    const name = m[3], attrs = m[2] + ' ' + m[4], say = /\sdata-say="([^"]*)"/.exec(' ' + attrs);
    seen.add(name);
    if (out.has(name) || /\bclass="[^"]*\bcredits\b/.test(attrs)) continue;
    let w = say ? say[1] : '';
    if (!say) { const from = m.index + m[0].length, end = tlEnd(T, from, m[1]); w = end < 0 ? '' : T.slice(from, end).replace(/<(button|svg|script|style)\b[\s\S]*?<\/\1>/gi, ' '); }
    w = tlPlain(w);
    if (/[\p{L}]/u.test(w)) out.set(name, w);
  }
  for (const name of names || []) if (!seen.has(name)) { const w = tlArgs(T, name, names); if (w) out.set(name, w); }
  return out;
}
// (T1, 9 December 2026; tools/engine/SPEC.md, "Translations as data (T1)") a story whose words are data (src/text.json, pasted
// into its main.js as TEXT) writes a line's words as T('<key>', ...values): each such call read as its words in the story's
// first language (the one its timeline and recording are in), the values it fills ({0}, {1} ...) shown as … as a part the
// story works out is: a ${T(...)} in a panel line as those words, a T(...) given to a helper (step, legendHTML) as a
// quoted string of them, so tlSay and tlArgs read them as they read words written in place. A key the words lack, and a
// key not written whole (T(k)), stay as they were (…). The text without TEXT is returned as it is
function tlText(text) {
  const m = /^const TEXT = (\{.*\});$/m.exec(text);
  let W = null;
  try { W = m ? JSON.parse(m[1]) : null; } catch (e) { W = null; }
  if (!W || !W.strings || !Array.isArray(W.langs)) return text;
  const words = k => { const s = Object.prototype.hasOwnProperty.call(W.strings, k) ? W.strings[k] : null; return s && typeof s[W.langs[0]] === 'string' ? s[W.langs[0]] : null; };
  const re = /\bT\(\s*(?:[^'"`()]*\?\s*)?(['"])([\w.-]+)\1/g, skip = [m.index, m.index + m[0].length];
  let o = '', i = 0, r;
  while ((r = re.exec(text))) {
    if (r.index >= skip[0] && r.index < skip[1]) continue;
    const w = words(r[2]);
    if (w === null) continue;
    // (the call's closing bracket, past the quoted strings and templates in it)
    let j = text.indexOf('(', r.index), d = 0;
    for (; j < text.length; j++) {
      const ch = text[j];
      if (ch === '\'' || ch === '"') { for (j++; j < text.length && text[j] !== ch; j++) if (text[j] === '\\') j++; }
      else if (ch === '`') { for (j++; j < text.length && text[j] !== '`'; j++) { if (text[j] === '\\') j++; else if (text[j] === '$' && text[j + 1] === '{') j = tlSkip(text, j); } }
      else if (ch === '(') d++;
      else if (ch === ')' && !--d) break;
    }
    if (j >= text.length) continue;
    const pre = /\$\{\s*$/.exec(text.slice(Math.max(i, r.index - 8), r.index)), post = /^\s*\}/.exec(text.slice(j + 1, j + 8));
    if (pre && post) { o += text.slice(i, r.index - pre[0].length) + w.replace(/\{\d+\}/g, '${0}'); i = j + 1 + post[0].length; }
    else { o += text.slice(i, r.index) + '\'' + w.replace(/\{\d+\}/g, '…').replace(/\\/g, '\\\\').replace(/'/g, '\\\'') + '\''; i = j + 1; }
    re.lastIndex = i;
  }
  return o + text.slice(i);
}
// the words of a line a helper writes: its name a quoted argument of a call or an array (step('title.set', CYAN, 'A set',
// 'one 3D scene'), [AMBER, 'Tokyo', 'places.tokyo']), the words that call's or array's other quoted arguments (a colour, a
// line's name and nothing with a letter left out; a computed part …); '' when no such argument has words. An occurrence whose
// nearest open bracket is a brace is no argument (the line's event in the pasted TIMELINE, an object) and is passed over
function tlArgs(T, name, names) {
  for (const q of ['\'', '"']) {
    for (let i = T.indexOf(q + name + q); i >= 0; i = T.indexOf(q + name + q, i + 1)) {
      let o = -1;
      for (let j = i - 1, d = 0; j >= 0 && i - j < 4000; j--) {
        const ch = T[j];
        if (ch === ')' || ch === ']' || ch === '}') d++;
        else if (ch === '(' || ch === '[' || ch === '{') { if (d) d--; else { if (ch !== '{') o = j; break; } }
      }
      if (o < 0) continue;
      const words = [];
      for (let j = o + 1, d = 0; j < T.length; j++) {
        const ch = T[j];
        if (ch === '\'' || ch === '"' || ch === '`') {
          const s = j;
          if (ch === '`') { for (j++; j < T.length && T[j] !== '`'; j++) { if (T[j] === '\\') j++; else if (T[j] === '$' && T[j + 1] === '{') j = tlSkip(T, j); } }
          else for (j++; j < T.length && T[j] !== ch; j++) if (T[j] === '\\') j++;
          const v = T.slice(s + 1, j), w = d || v === name || names.includes(v) || /^#[0-9a-f]{3,8}$/i.test(v) ? '' : tlPlain(v);
          if (/[\p{L}]/u.test(w)) words.push(w);
        } else if (ch === '(' || ch === '[' || ch === '{') d++;
        else if ((ch === ')' || ch === ']' || ch === '}') && !d--) break;
      }
      if (words.length) return words.join(' ');
    }
  }
  return '';
}
// where the voice speaks in story time, which a retime never moves (the recording is fixed): each spoken line from its panel
// line's time in the story's own events to the next spoken line of its chapter, the chapter's last to where its words end
// (TIMELINE.narration.ends, recording seconds, taken to story time by the pairs as the story's storyT takes them; a chapter
// with none: its end). [{ t, t1, line, words }] in time order; none for a timeline without the narration's timing, and none
// while no voice is laid out (F6: no ends, a story made from a template on its own clock or a reading pace, tools/pace.mjs:
// nothing is spoken, and the words a voice would read move with their panel lines; narrate.mjs <key> --lines lists them)
function tlVoice(T, text) {
  const N = T.narration;
  if (!N || !Array.isArray(N.sync) || N.sync.length < 2 || !N.ends || !Object.keys(N.ends).length) return [];
  const W = N.sync, E = N.ends, C = T.chapters, say = tlSay(text, [...new Set(tlNorm(T.ev).ev.filter(e => e.what === 'line').map(e => e.line))]);
  const st = r => { for (let i = 1; i < W.length; i++) if (r <= W[i][0]) { const [n0, o0] = W[i - 1], [n1, o1] = W[i]; return o0 + (o1 - o0) * (r - n0) / (n1 - n0); } return W[W.length - 1][1] + (r - W[W.length - 1][0]); };
  const chOf = t => C.find((c, i) => t >= c.a && (t < c.b || i === C.length - 1)) || C[0];
  const L = tlNorm(T.ev).ev.filter(e => e.what === 'line' && say.has(e.line)).map(e => ({ t: e.t, line: e.line, words: say.get(e.line), ch: chOf(e.t) }));
  const r3 = x => Math.round(x * 1000) / 1000;
  return L.map((v, i) => {
    const n = L[i + 1], end = typeof E[v.ch.key] === 'number' ? st(Math.max(0, E[v.ch.key])) : v.ch.b;
    return { t: v.t, t1: r3(n && n.ch === v.ch ? Math.max(v.t, n.t) : Math.max(v.t + 0.5, end)), line: v.line, words: v.words };
  });
}
const tlSig = ev => JSON.stringify(ev);
const tlDirty = () => TLS.open && TLS.hist[TLS.pos] !== TLS.saved;
// a copy's timing opened in the lane view (a page, a relay this page may write to: never with &visit); refused with its
// reason in the view's note where the Timing button could be pressed
async function tlOpen(name) {
  const c = COPIES.list.find(x => x.name === name), gen = ++TLS.gen;
  const no = !c ? 'no copy ' + name + ' on the relay' : XR.on ? 'a story\'s timing is edited on a page, not in a headset' : !canWrite() ? 'this page may not write to the relay'
    : camShows() ? 'not while the camera mode shows the view: leave camera mode first' : '';
  if (no) { if (!TLS.open && !TLS.busy) { TLS.note = 'Timing not opened: ' + no + '.'; dirty(true); } return false; }
  if (tlDirty() && TLS.name !== name && !confirm('Close the timing of ' + TLS.name + '? Its unsaved changes go.')) return false;
  Object.assign(TLS, { open: false, name, key: c.key, title: c.title, own: null, ev: [], hist: [], pos: 0, saved: '', busy: 'open', note: 'Reading the story\'s timeline...', u: 0, q: null });
  dirty(true);
  try {
    const [own, A] = await Promise.all([tlOwn(c.key), HOST.arrange.read(name)]);
    if (gen !== TLS.gen) return false;
    if (!own) { Object.assign(TLS, { busy: '', note: c.title + '\'s timeline is code, not data: only a story with src/timeline.json is retimed here (Open plays the copy, whose page edits its timing)' }); dirty(true); return false; }
    const T = A && A.timeline, mine = T && typeof T === 'object' && T.from === own.fp && Array.isArray(T.ev);
    const ev = tlNorm(mine ? T.ev : own.ev).ev, len = own.chapters[own.chapters.length - 1].b;
    // (a timing made on an older timeline: the view starts from the story's own, and Save is offered at once, '' never being
    // a state of the events, so the old timing can be taken out of the copy without an edit first)
    Object.assign(TLS, { open: true, own, ev, hist: [tlSig(ev)], pos: 0, saved: T && !mine ? '' : tlSig(ev), busy: '', u: 0,
      note: T && !mine ? 'This copy\'s timing was made on an older timeline of the story: it starts again from the story\'s own (Save replaces it).' : '',
      q: { id: '@tl', kind: 'q', tl: true, rec: { name: 'Timing of ' + c.title + ' (' + name + ')', len, ev, col: SEQ_COL, locked: false } } });
    if (typeof SV !== 'undefined') Object.assign(SV, { id: '', fit: '' });
  } catch (e) {
    if (gen === TLS.gen) Object.assign(TLS, { busy: '', note: 'The timing could not be opened: ' + e.message });
  }
  dirty(true);
  return TLS.open;
}
function tlClose(force) {
  if (!TLS.open && !TLS.note) return;
  if (!force && tlDirty() && !confirm('Close the timing? Your unsaved changes go.')) return;
  TLS.gen++;
  Object.assign(TLS, { open: false, own: null, ev: [], hist: [], pos: 0, saved: '', busy: '', note: '', q: null });
  dirty(true);
}
// a change of the events (checked as the story checks them): one Undo step
function tlSet(ev) {
  if (!TLS.open) return false;
  const n = tlNorm(ev).ev, s = tlSig(n);
  if (s === TLS.hist[TLS.pos]) return false;
  TLS.hist = TLS.hist.slice(0, TLS.pos + 1); TLS.hist.push(s);
  if (TLS.hist.length > TL_HIST) TLS.hist.shift();
  TLS.pos = TLS.hist.length - 1;
  TLS.ev = TLS.q.rec.ev = n;
  TLS.note = '';
  dirty(true);
  return true;
}
function tlUndo(d) {
  const p = TLS.pos + d;
  if (!TLS.open || p < 0 || p >= TLS.hist.length) return false;
  TLS.pos = p; TLS.ev = TLS.q.rec.ev = JSON.parse(TLS.hist[p]);
  if (typeof SV !== 'undefined') SV.sel = new Set();
  dirty(true);
  return true;
}
// one event's time and length set from the lane view's fields (null: unchanged)
function tlEdit(i, t, dur) {
  const e = TLS.ev[i];
  if (!e) return false;
  const r = Object.assign({}, e);
  if (t !== null && Number.isFinite(t)) r.t = Math.max(0, Math.min(36000, t));
  if (dur !== null && Number.isFinite(dur) && TL_KINDS[e.what].f.includes('dur')) r.dur = Math.max(0, Math.min(36000, dur));
  const ev = TLS.ev.slice();
  ev[i] = r;
  // (where the edited event stands once tlNorm has sorted them: by time to the millisecond, ties in their order, as tlNorm
  // sorts; so the one edited stays selected, never an equal one beside it)
  const r3 = x => Math.round(x * 1000) / 1000, j = ev.map((e, k) => [r3(e.t), k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).findIndex(x => x[1] === i);
  const ok = tlSet(ev);
  if (ok && typeof SV !== 'undefined') { SV.sel = new Set(j >= 0 ? [j] : []); SV.evRef = TLS.ev; }
  return ok;
}
// Save: the copy's arrangement read afresh (another editor's changes kept), its timeline written, the rest as it was;
// a timing equal to the story's own takes the timeline out (the copy plays the story's own)
async function tlSave() {
  if (!TLS.open || TLS.busy) return false;
  TLS.busy = 'save'; TLS.note = ''; dirty(true);
  const name = TLS.name, s = TLS.hist[TLS.pos], ev = JSON.parse(s), own = TLS.own;
  let ok = false;
  try {
    const A = await HOST.arrange.read(name);
    if (s === tlSig(tlNorm(own.ev).ev)) delete A.timeline;
    else A.timeline = { v: 1, from: own.fp, ev };
    await HOST.arrange.save(name, A);
    ok = true;
    if (TLS.name === name) { TLS.saved = s; TLS.note = 'Saved on the relay: every device that plays ' + name + ' plays this timing.'; }
  } catch (e) { if (TLS.name === name) TLS.note = 'Not saved: ' + e.message; }
  TLS.busy = '';
  dirty(true);
  return ok;
}
// the copy played: the story starts with it (as the copy's Open), the timing closed first (asked when unsaved)
function tlPlay() {
  if (!TLS.name) return;
  const n = TLS.name;
  if (tlDirty() && !confirm('Play the copy as last saved? Your unsaved changes go.')) return;
  tlClose(true);
  copyOpen(n);
}
// a lane's name in the lane view: a set's, a param's, or the camera, labels, panel and sound
const TL_LANE = { camera: 'Camera', labels: 'Labels', panel: 'Panel lines', sound: 'Sound effects' };
const tlLane = on => TL_LANE[on] || (TLS.own && TLS.own.ev.some(e => e.on === on && (e.what === 'show' || e.what === 'hide')) ? 'set ' + on : on);
// an event's words on its block, and its colour
const tlWords = e => (e.what === 'cue' ? e.name : e.what === 'line' ? e.line : e.what === 'cam' ? (e.view || 'default') + (e.ease === 'spin' ? ' ↻' : '') : e.what === 'label' ? String(e.html).replace(/<[^>]*>/g, '') : e.what === 'ramp' ? 'ramp ' + e.from + ' → ' + e.to : e.what === 'globe' ? (e.view !== undefined ? e.view : e.ll.slice(0, 3).map(x => Math.round(x * 10) / 10).join(', ')) + (e.way === 'east' ? ' →' : '') : e.what);
const TL_COL = { show: '#3ee08f', hide: '#ff5a4b', ramp: '#46d9ff', key: '#46d9ff', jump: '#46d9ff', cam: '#4f9dff', globe: '#4f9dff', label: '#ff5ad9', line: '#c9d6e8', cue: '#ffb43b' };
// the lane view is the timing's while it is open (a page only, the studio as a page: never in a headset)
const tlWant = () => TLS.open && !XR.on && !(GL.renderer && GL.renderer.xr.isPresenting) && !HOST.picking && !VW.open && !GL.gone && !OPT.visit;
// for the tests (STUDIO.timing): the state, and a drag of event i by dt as the lane view makes it
const tlState = () => ({ open: TLS.open, name: TLS.name, key: TLS.key, busy: TLS.busy, note: TLS.note, ev: JSON.parse(JSON.stringify(TLS.ev)), dirty: tlDirty(), pos: TLS.pos, hist: TLS.hist.length, fp: TLS.own ? TLS.own.fp : '', u: TLS.u,
  voice: TLS.own && TLS.own.voice ? JSON.parse(JSON.stringify(TLS.own.voice)) : [] });
