// The shell's link gate (v297; the owner, 6 December 2026: a studio link card "can go to stories.lbi-netmed.com for now,
// should be placeable like a story card now but different look since its a link"): every opening of an address goes
// through HOST.link(to), never a story's own window.open (tools/packages/check.mjs refuses one). The address rule below is
// the same text in check.mjs (the lines between the link-rule marks; the smoke block 'studio links' tests both copies
// against one list): https only, at most 2,000 characters, no space, control or direction character, no name or password
// in it, no query or fragment parameter (split at & and ;) named like a token, key, password, secret or signature (plurals
// and numbered ones too, authorization and bearer), none starting x-amz-. It filters no host (localhost, an IP address and
// an international name pass; the card shows the host as the browser reads it, xn--... for the last) and cannot see a
// secret in the path (/s/<token>). A refused address opens nothing and says so. On a page the address opens in a new tab
// inside the click (the opener cleared). In a headset session the page opens inside the press, then the shell ends the
// session itself (counted as its own end, never as one that closed by itself: HOST.xr.endOwn) and keeps the place for 30
// minutes (HOST.live.keep('link'): Enter AR or VR to continue brings the same story or studio scene back, also after the
// browser reloaded the tab; another story opened outside a room lets it go); outside a shared room the story pauses
// first, in a room the room's moment is where one comes back. When the browser refused to open it the session stays and
// the card says so. #linkend=keep (a tester's address word, read as the page loads: gone with the next load without it)
// keeps the session, and the story plays on; the bench and the performance run open nothing; the desktop preview camera's
// pretend session is no headset session here (the page's tab only).
// Nothing of a link goes into state(), a room key, an effect or a log line.
HOST.link = (function () {
  // link-rule:start (the same lines in index.html, HOST.link, and tools/packages/check.mjs; trimmed, the smoke compares them)
  const LINK_MAX = 2000;
  const linkSecret = n => {
    const raw = String(n), w = raw.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (raw.toLowerCase().startsWith('x-amz-')) return true;
    return w.some(x => /^(keys?|sigs?|auth|authori[sz]ation|bearer|pass|pwd|jwt|otp)\d*$/.test(x) || /(tokens?|secrets?|signatures?|passwds?|passwords?|apikeys?|accesskeys?|privatekeys?|secretkeys?|authkeys?|sessionkeys?|credentials?)\d*$/.test(x));
  };
  function linkWhy(to) {
    const s = typeof to === 'string' ? to : '';
    if (!s) return 'no address';
    if (s.length > LINK_MAX) return 'longer than 2,000 characters';
    if (/[\s\\\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/.test(s)) return 'a space or a control character in it';
    if (!/^https:\/\/[^/?#]/i.test(s)) return 'not an https:// address';
    let u;
    try { u = new URL(s); } catch (e) { return 'not an address'; }
    if (u.protocol !== 'https:' || !u.hostname) return 'not an https:// address';
    if (u.username || u.password || /^https:\/\/[^/?#]*@/i.test(s)) return 'a name or password in it';
    for (const part of [u.search.slice(1), u.hash.slice(1)]) {
      for (const kv of part.split(/[&;]/)) {
        let n = kv.split('=')[0];
        try { n = decodeURIComponent(n.replace(/\+/g, ' ')); } catch (e) { /* as written */ }
        if (n && linkSecret(n)) return 'a parameter named like a password, key or token';
      }
    }
    return '';
  }
  // link-rule:end
  // (where the gate says what it did: a notice in front of you in a headset, the page's message line otherwise)
  const tell = text => {
    try { if (HOST.session && HOST.collab && HOST.collab.notice) { HOST.collab.notice('Link', text, 5000); return; } } catch (e) { /* the page's line */ }
    const m = document.getElementById('xrmsg');
    if (!m) return;
    m.textContent = text; m.style.display = 'block';
    clearTimeout(tell.t); tell.t = setTimeout(() => { m.style.display = 'none'; }, 6000);
  };
  const held = () => !!(HOST.benchSoon || (HOST.bench && HOST.bench.on && HOST.bench.on()) || (HOST.bench && HOST.bench.hold && HOST.bench.hold()) || (HOST.perfRun && HOST.perfRun.on && HOST.perfRun.on()));
  const keepSession = () => { try { return sessionStorage.getItem('linkEnd') === 'keep'; } catch (e) { return false; } };
  // { ok, why: 'address' | 'bench' | 'refused', say, ended }: say is what was said
  function link(to) {
    const why = linkWhy(to);
    if (why) { const say = 'This link was not opened: ' + why + '.'; tell(say); return { ok: false, why: 'address', say }; }
    if (held()) { const say = 'Links open nothing on the headset bench or in the performance run.'; tell(say); return { ok: false, why: 'bench', say }; }
    let w = null;
    try { w = window.open(to, '_blank'); } catch (e) { w = null; }
    if (!w) { const say = 'The browser did not open the link.'; tell(say); return { ok: false, why: 'refused', say }; }
    try { w.opener = null; } catch (e) { /* another origin's window */ }
    // (the desktop preview camera's pretend session is not a headset's: it is left alone, as on a page)
    const s = HOST.session && !(HOST.collab && HOST.collab.previewOn && HOST.collab.previewOn()) ? HOST.session : null;
    if (!s || keepSession()) return { ok: true, ended: false };   // (#linkend=keep: the session and the story go on)
    // (outside a shared room the story waits where it was; in a room the room's clock goes on, and one comes back to it)
    const A = HOST.cur && HOST.cur.collab && HOST.cur.collab.APP, room = !!(HOST.collab && HOST.collab.code);
    const wasPlaying = !!(A && A.mode === 'story' && A.playing);
    if (A && !room && A.mode === 'story') A.playing = false;
    try { HOST.live.keep('link', { playing: wasPlaying, room }); } catch (e) { console.warn('The place was not kept:', e); }   // (the session ends all the same: the page is open)
    try { const p = HOST.xr.endOwn(s); if (p && p.catch) p.catch(() => {}); } catch (e) { /* already ending */ }
    return { ok: true, ended: true };
  }
  link.why = linkWhy;
  link.max = LINK_MAX;
  // (for developer mode's link to the architecture page, a plain link of the app's own (HOST.dev): the same hold and words)
  link.held = held;
  link.hold = ev => { if (!held()) return false; if (ev && ev.preventDefault) ev.preventDefault(); tell('Links open nothing on the headset bench or in the performance run.'); return true; };
  return link;
})();
// (#linkend=keep, a tester's address word: a link opened in a headset leaves the session running; #linkend=end as before.
// Read as the page loads, so it lasts while this load does (the shell rewrites the address) and a load without it ends it)
{ const m = /(?:^#|&)linkend=(keep|end)(?:&|$)/.exec(location.hash); try { if (m) sessionStorage.setItem('linkEnd', m[1]); else sessionStorage.removeItem('linkEnd'); } catch (e) { /* storage blocked */ } }
