  // what the pages show, for the menu's signature: their tabs, and the one shown's own (its sig hook)
  const pagesSig = () => { if (!MP.size) return ''; const k = /^pg:/.test(PNL.tab) ? PNL.tab.slice(3) : /^pg:/.test(PNL.page) ? PNL.page.slice(3) : '', p = k && MP.get(k); return [...MP.values()].map(q => q.id + '\u0001' + q.label).join('\u0002') + '|' + (p && p.sig ? String(nz(p.sig, '')) : ''); };
  function limitedPage(S, x, y, w) {
    const ctx = S.ctx, bw = (w - 16) / 2;
    const line = () => { ctx.fillStyle = 'rgba(149,166,189,0.22)'; ctx.fillRect(x, y, w, 2); y += 18; };
    const note = (s, at) => { ctx.font = FONT(21); ctx.fillStyle = MUTED; wrapText(ctx, s, x + bw + 16, at + 2, bw, 28, 2); };
    if (!/^(main|guide|pass|pg:.+)$/.test(PNL.page)) { if (PNL.page === 'notes') notesRelease(); PNL.page = 'main'; }   // (a full page left open as it locked)
    // (a page HOST.menuPage added, V2: opened from its row below, Back at its foot; one taken away meanwhile: this page)
    if (/^pg:/.test(PNL.page)) { const p = MP.get(PNL.page.slice(3)); if (p) return menuPageDraw(S, p, x, y, w, true); PNL.page = 'main'; }
    if (PNL.page === 'guide') { if (guideOn()) return guidePage(S, x, y, w); PNL.page = 'main'; }
    if (PNL.page === 'pass') { if (authAsk()) return passPage(S, x, y, w); PNL.page = 'main'; PNL.pass = ''; PNL.home = false; }
    if (authAsk()) {   // (the relay wants its password: its keypad page, as on the Circles tab)
      ctx.font = FONT(23); ctx.fillStyle = AUTH.state === 'need' || AUTH.state === 'checking' ? INK : '#ffb43b';
      y += wrapText(ctx, AUTH_TEXT + ' ' + (AUTH.state === 'need' ? 'Enter it once on this headset.' : authLine()), x, y, w, 31, 2) + 10;
      button(S, 'pass', x, y, w, 62, 'Relay password', () => { PNL.tab = 'circles'; PNL.page = 'pass'; PNL.pass = ''; PNL.home = false; }, { primary: true, px: 25 });
      y += 78; line();
    }
    if (askHere()) { y = questionRows(S, x, y, w); line(); }
    // the story here: its title, then Play or Pause and Start again
    const A = storyApp(), m = A && meta(HOST.curKey), st = !!(A && A.mode === 'story');
    ctx.font = FONT(22, 700); ctx.fillStyle = (m && m.col) || MUTED;
    ctx.fillText(fit(ctx, A ? ((m && m.title) || '').toUpperCase() : away() ? 'NO STORY HERE: WALK INTO A CIRCLE' : 'NO STORY ON SHOW', w), x, y); y += 38;
    // (presenter mode: the presenter plays the story for everyone, so both greyed on a headset that is not the presenter)
    const pb = presBlocked();
    button(S, 'lim:play', x, y, bw, 64, st && A.playing ? 'Pause' : 'Play', st && !pb ? () => A.togglePlay() : null, { primary: st && !A.playing && !pb, px: 26 });
    button(S, 'lim:again', x + bw + 16, y, bw, 64, 'Start again', A && !pb ? () => { if (A.mode !== 'story') A.enterStory(0); else A.seek(0); if (A.mode === 'story' && !A.playing) A.togglePlay(); } : null, { px: 26 });
    y += 80;
    // the sound (this headset's own) and the effects' volume, each press the next step
    const mu = !!HOST.audio.muted;
    button(S, 'set:sound', x, y, bw, 60, mu ? 'Sound: off' : 'Sound: on', () => (HOST.audio.mute ? HOST.audio.mute(!mu) : HOST.audio.toggle()), { on: !mu, px: 23 });
    if (HOST.sfx) button(S, 'sfxvol', x + bw + 16, y, bw, 60, 'Effects volume: ' + Math.round(HOST.sfx.volume() * 100) + '%', () => HOST.sfx.setVolume(HOST.sfx.nextVolume()), { px: 22 });
    else note(mu ? 'Nothing plays until it is on' : 'This headset only', y);
    y += 76;
    const su = HOST.xr.subs();
    button(S, 'subs', x, y, bw, 60, su ? 'Subtitles: on' : 'Subtitles: off', () => HOST.xr.setSubs(!su), { on: su, px: 23 });
    note('The spoken words, low in your view. This headset only', y);
    y += 76;
    // the story's languages (langButtons: a story that states two or more), each named in itself; this headset only. Two a
    // row up to four, three a row above that, and at most nine (three rows), the one on show always among them, so a story
    // with many languages never pushes the rows below off the panel
    const lgAll = langButtons(), lg = lgAll.slice(0, 9), lc = lg.length > 4 ? 3 : 2, lw = (w - 16 * (lc - 1)) / lc;
    if (lgAll.length > 9 && !lg.some(o => o.on)) { const on = lgAll.find(o => o.on); if (on) lg[8] = on; }
    for (let i = 0; i < lg.length; i += lc) {
      for (let j = 0; j < lc && i + j < lg.length; j++) { const o = lg[i + j]; button(S, 'lim:lang:' + o.l, x + j * (lw + 16), y, lw, 60, o.name, o.fn, { on: o.on, tog: null, px: lc === 3 ? 21 : 23 }); }
      y += 76;
    }
    // the pages HOST.menuPage added (V2: the network viewer's card of your own), two a row, each opening its page here
    const pgs = [...MP.values()];
    for (let i = 0; i < pgs.length; i += 2) {
      for (let j = 0; j < 2 && i + j < pgs.length; j++) { const id = pgs[i + j].id; button(S, 'lim:pg:' + id, x + j * (bw + 16), y, bw, 60, pgs[i + j].label, () => { PNL.page = 'pg:' + id; }, { px: 23 }); }
      if (pgs.length === 1) note('This headset only', y);
      y += 76;
    }
    line();
    // out of the circle (Back to the lobby: every circle again), and lining up again
    const arcNow = arcSt();
    button(S, 'tolobby', x, y, bw, 60, 'Leave the circle', HOST.session && !CAM.on && C.live && !(arcNow && arcNow.id === C.live) ? () => { sfx('enter'); toLobby(''); } : null, { px: 23 });
    note('Back to the lobby: every circle again', y);
    y += 76;
    const ag = !!R.again, cal = R.state === 'mark-a' || R.state === 'mark-b';
    // calibrating by hand here too (the owner, 26 November 2026: "add calibrate to the limited menu too"): how this
    // headset lines up (as the Circles tab says it), Calibrate (Stop calibrating while it runs: the full menu's guideCal)
    // and Room setup (the guide by hand), only in the room with the others
    const hand = !!(C.code && HOST.session && here() && !CAM.on);
    if (hand) { const L = lineUp(); ctx.font = FONT(21, 700); ctx.fillStyle = luCol(L); y += wrapText(ctx, L.text || 'Lining up with the room...', x, y, w, 28, 2) + 10; }
    button(S, 'realign', x, y, bw, 60, ag ? 'Lining up...' : 'Line up again', R.session && !cal && !askHere() ? () => realignNow() : null, { on: ag, px: 23 });
    note('Things in the wrong place?', y);
    y += 76;
    if (hand) {
      const on = !!R.calib;
      button(S, 'lim:cal', x, y, bw, 60, on ? 'Stop calibrating' : 'Calibrate', on || (R.session && !askHere()) ? guideCal : null, { on, px: 23 });
      if (guideOn()) button(S, 'lim:guide', x + bw + 16, y, bw, 60, 'Room setup', () => guideOpen(PNL.gs, 'hand'), { px: 23 });
      else note(on ? 'Touch the tape crosses, A then B' : 'Touch the tape crosses on the floor', y);
      y += 76;
    }
    line();
    button(S, 'close', x, y, w, 64, 'Close', () => menuOpen(false, 'close'), { px: 26 });
    return y + 64 + 24;
  }
  function drawPanel() {
    const S = OV.panel, t = performance.now();
    // (v222: what the menu shows is asked at most 10 times a second, not every frame; a press, a page or a poke clears
    // S.sig and it is drawn on the next frame, as before; what is pointed at is lit every frame)
    if (S.sig && t - (S.sigAt || 0) < 100) { panelHover(S); return; }
    S.sigAt = t;
    const sig = panelSig();
    if (sig === S.sig) { panelHover(S); return; }
    S.sig = sig; S.draws = (S.draws || 0) + 1; S.hdrawn = S.hover;
    if (sig !== S.csig) { S.csig = sig; S.cver = (S.cver || 0) + 1; }   // (what it shows, the light of what is pointed at aside)
    PNL.strip = null;   // (the Debug tab's read-outs, drawn on their own as they change: stripStep)
    const TA = tabsAll(), ctx = S.ctx, W = S.w, x = 34, w = W - 68, bw = (w - 16) / 2, tw = (w - 16 * (TA.length - 1)) / TA.length;
    const YOU = 36 + 70 + 46 + 28;   // the You section at the bottom (its label, name, colours and margin): kept free
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, S.h); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    S.regions = [];
    const lim = menuLimited();   // (v214: a shared room's limited menu, one page and no tabs, Close at its foot)
    // the header: Menu and the time (the watch's, gone), how it closes again, and Close
    ctx.font = FONT(34, 700); ctx.fillStyle = INK; ctx.fillText('Menu', x, 24);
    { const mw = ctx.measureText('Menu').width; ctx.font = FONT(30); ctx.fillStyle = MUTED; ctx.fillText(timeNow(), x + mw + 22, 27); }
    ctx.font = FONT(20); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, menuHint(), lim ? w : w - 170), x, 72);
    if (!lim) button(S, 'close', W - 34 - 150, 26, 150, 60, 'Close', () => menuOpen(false, 'close'));
    let y = 118;
    const line = () => { ctx.fillStyle = 'rgba(149,166,189,0.22)'; ctx.fillRect(x, y, w, 2); y += 18; };
    const label = (s, col) => { ctx.font = FONT(22, 700); ctx.fillStyle = col || MUTED; ctx.fillText(s.toUpperCase(), x, y); y += 36; };
    const note = (s, at) => { ctx.font = FONT(21); ctx.fillStyle = MUTED; wrapText(ctx, s, x + bw + 16, at + 2, bw, 28, 2); };   // (beside a button)
    // as tall as what it shows (it hangs from its top edge, so the tabs stay put): the background goes in behind
    // (a tab taller than the canvas loses its last rows: logged once a height, v265, which the smoke take-all block reads)
    const finish = y => {
      const H = Math.min(S.h, Math.ceil(y));
      S.need = Math.ceil(y);   // (v328: how tall the tab drawn last wanted to be, for tests: HOST.collab.overlay().panel.need)
      if (y > S.h && S.over !== Math.ceil(y)) { S.over = Math.ceil(y); log('menu too tall', { tab: PNL.tab, y: Math.ceil(y), h: S.h }); }
      ctx.globalCompositeOperation = 'destination-over';
      rr(ctx, 0, 0, W, H, 24); ctx.fillStyle = 'rgba(8,15,28,0.95)'; ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      rr(ctx, 1, 1, W - 2, H - 2, 24); ctx.lineWidth = 2; ctx.strokeStyle = C.code ? 'rgba(70,217,255,0.5)' : 'rgba(140,170,210,0.3)'; ctx.stroke();
      showTop(S, H);
      panelSend(S, H);
    };
    // the tabs (a press shows the tab's first page; the one used last is kept on this headset)
    if (!lim) {
      TA.forEach(([k, l], i) => button(S, 'tab:' + k, x + i * (tw + 16), y, tw, 60, l, () => setTab(k), { on: PNL.tab === k, tog: null, px: TA.length > 4 ? 20 : 24 }));
      y += 76;
    }
    line();
    PNL.mirror = null;
    // a keypad waiting for a word (HOST.collab.keypad), whatever the tab: in place of it
    if (PNL.kp) { finish(keyPage(S, x, y, w)); return; }
    if (lim) { finish(limitedPage(S, x, y, w)); return; }
    // a page HOST.menuPage added (V2): its tab; one taken away meanwhile: the Story tab
    if (/^pg:/.test(PNL.tab)) { const p = MP.get(PNL.tab.slice(3)); if (p) { finish(menuPageDraw(S, p, x, y, w, false)); return; } PNL.tab = 'story'; }
    if (PNL.tab === 'story') {
      // the story on show's own two panels (its text and explore panes, its play bar), drawn by the story and shown on
      // planes over this canvas in the room this leaves for them (mirrorStep); pointing there points at the story's
      // panel, so every button and slider works as it does there. None on the Stories screen or away from a station
      const sp = storyPanels(), m = sp && meta(HOST.curKey);
      if (!sp) {
        ctx.font = FONT(24); ctx.fillStyle = MUTED;
        y += wrapText(ctx, away() ? 'No story here yet: walk into a circle to see its story.' : 'No story on show: pick one on the Stories screen first.', x, y, w, 32, 3) + 20;
        finish(y);
        return;
      }
      const L0 = liveSt(), tt = L0 && runs(L0) === HOST.curKey && !L0.kind ? stTitle(L0) : (m && m.title) || '';   // (a studio circle's: its scene)
      ctx.font = FONT(22, 700); ctx.fillStyle = (m && m.col) || MUTED; ctx.fillText(fit(ctx, tt.toUpperCase(), w), x, y); y += 38;
      const hm = w * sp.main.h / sp.main.w, hf = w * sp.foot.h / sp.foot.w;
      PNL.mirror = { x, w, y0: y, hm, hf, gap: 12 };
      y += hm + 12 + hf + 26;
      y = takeRows(S, x, y, w, bw);   // (v304: the takes' rows, takes.js)
      finish(y);
      return;
    }
    if (PNL.tab === 'settings') {
      // Exit (leave VR or AR), Recenter (as the story panel's: at a station its scene and panel back where the story puts
      // them, for everyone at its circle; greyed while its story is locked) and Anchor (the Stories screen's until v109:
      // the scenes and panels kept at this spot in the room, for every story; anchored, Recenter is Place again. In a
      // shared room the room places everything: there it can be turned off, not on), then the slideshow and Repeat for
      // every story (this headset's own)
      const rc = recenterRow(), b3 = (w - 32) / 3, an = !!(HOST.anchor && HOST.anchor.on);
      // (while the VR goggles are on, flight.js: Exit takes them off, the session stays)
      const gogOn = !!(HOST.flight && HOST.flight.on && HOST.flight.on());
      button(S, 'exit', x, y, b3, 60, gogOn ? 'Goggles off' : 'Exit', () => { if (gogOn) { HOST.flight.off('menu'); menuOpen(false, 'goggles'); } else if (HOST.session && HOST.session.end) HOST.session.end(); });
      button(S, 'recenter', x + b3 + 16, y, b3, 60, rc.label, rc.fn);
      if (HOST.anchor) button(S, 'set:anchor', x + 2 * (b3 + 16), y, b3, 60, an ? 'Anchor: on' : 'Anchor: off', an || !C.code ? () => HOST.anchor.set(!an) : null, { on: an });
      y += 76;
      if (HOST.slides) {
        const on = !!HOST.slides.global();
        button(S, 'slides', x, y, bw, 60, on ? 'Slideshow: on' : 'Slideshow: off', () => HOST.slides.setGlobal(!on), { on, px: 23 });
        note('Every story waits at the end of each chapter', y);
        y += 76;
      }
      // Repeat, each press the next (off, all, one): at a story's end the next story (after the last, the first) or the
      // same one again; never at a shared room's circle (a story's end there opens explore mode)
      if (HOST.setRepeat) {
        const rp = /^(all|one)$/.test(HOST.repeat) ? HOST.repeat : 'off', nr = { off: 'all', all: 'one', one: 'off' }[rp];
        button(S, 'set:repeat', x, y, bw, 60, 'Repeat: ' + rp, () => HOST.setRepeat(nr), { on: rp !== 'off', tog: nr === 'off', px: 23 });
        note(C.code ? 'Not in a shared room: a story\'s end opens explore mode there' : { off: 'At a story\'s end: explore mode', all: 'Every story, one after another', one: 'The same story again and again' }[rp], y);
        y += 76;
      }
      // the scenes' small labels and the cards (the story panels, station cards and name tags), each on top, in 3D or hidden
      // (each press the next, from its default: labels on top, cards in 3D; lit while shown, and a press that hides sounds
      // as turning off) and free moving, for every story, in a room the room's; subtitles this headset's own (v215: in a room
      // over the room's default, until it rejoins)
      const lm = HOST.xr.labels(), cm = cardMode(), fr = HOST.xr.free(), su = HOST.xr.subs(), SAY = { fixed: 'in 3D', hidden: 'hidden', face: 'on top' };
      const nl = { face: 'fixed', fixed: 'hidden', hidden: 'face' }[lm], nc = { fixed: 'face', face: 'hidden', hidden: 'fixed' }[cm];
      button(S, 'labels', x, y, bw, 60, 'Labels: ' + SAY[lm], () => HOST.xr.setLabels(nl), { on: lm !== 'hidden', tog: nl === 'hidden' });
      if (HOST.xr.setCards) button(S, 'cards', x + bw + 16, y, bw, 60, 'Cards: ' + SAY[cm], () => HOST.xr.setCards(nc), { on: cm !== 'hidden', tog: nc === 'hidden' });
      y += 76;
      button(S, 'free', x, y, bw, 60, fr ? 'Moving: free' : 'Moving: facing you', () => HOST.xr.setFree(!fr), { on: fr });
      button(S, 'subs', x + bw + 16, y, bw, 60, su ? 'Subtitles: on' : 'Subtitles: off', () => HOST.xr.setSubs(!su), { on: su });
      y += 76;
      // moving with the sticks in VR (HOST.xr.walk: this headset's own, never the room's; the left stick clicked twice too),
      // greyed where it does not apply (AR, in a room with the others, a page with its own stick walk), saying why; a page
      // that switches its sticks with it (the studio) says what it does there (sticks.note); a headset elsewhere in a room
      // is told the others see it move
      if (HOST.xr.setWalk) {
        const wo = HOST.xr.walk(), wy = HOST.xr.walkWhy(), pg = HOST.cur && HOST.cur.sticks;
        // (v202: half a row, Turn beside it: smooth, the default, or 30-degree steps (HOST.xr.turn, this headset's own); the
        // tab has no room for another row)
        button(S, 'walk', x, y, HOST.xr.setTurn ? bw : w, 60, HOST.xr.setTurn ? (wo ? 'Stick moving: on' : 'Stick moving: off') : wo ? 'Moving with the sticks: on' : 'Moving with the sticks: off', wy ? null : () => HOST.xr.setWalk(!wo), { on: wo, px: 23 });
        if (HOST.xr.setTurn) {
          const tu = HOST.xr.turn() === 'steps' ? 'steps' : 'smooth';
          button(S, 'turn', x + bw + 16, y, bw, 60, 'Turn: ' + tu, () => HOST.xr.setTurn(tu === 'smooth' ? 'steps' : 'smooth'), { on: tu === 'smooth', tog: null, px: 23 });
        }
        y += 68;
        ctx.font = FONT(21); ctx.fillStyle = MUTED;
        y += wrapText(ctx, wy ? walkWords(wy) : pg && pg.note ? String(pg.note) : walkAway() ? 'Left stick: move. Right stick: turn' + turnSay() + '. You are elsewhere, so it works in this room: the others see you move. Or click the left stick twice. This headset\'s own.' : 'Left stick: move. Right stick: turn' + turnSay() + '. Or click the left stick twice. This headset\'s own.', x + 4, y, w - 8, 28, 3) + 14;
      }
      // each extra here with a menu entry (HOST.extras, extras/<key>/extra.json's menu: the spaceship's launch and land
      // among them): its row, started or stopped as its control does; greyed where it cannot start (what the extra says:
      // no controller in the right hand, a phone, camera mode; presenter mode on a headset that is not the presenter, the
      // shell's), saying why; one running may still stop. Its words are the extra's (its menu hook)
      if (HOST.extras) for (const r of HOST.extras.rows()) {
        button(S, 'extra:' + r.key, x, y, w, 60, r.label, r.why ? null : () => { HOST.extras.act(r.key, 'menu'); menuOpen(false, 'extra'); }, { on: r.on, px: 23 });
        y += 68;
        ctx.font = FONT(21); ctx.fillStyle = MUTED;
        y += wrapText(ctx, r.why || r.note, x + 4, y, w - 8, 28, 3) + 14;
      }
      // the frame-rate read-out low in your view (this headset's own, never the room's); beside it since v263 Take all stories
      // (index.html HOST.offline, as the Stories screen's row on a page: every story's files and narration on this headset
      // for use offline, its progress on the button; this device's own, never the room's). Side by side, as the tab has no
      // room for another row (a room in AR at a station with a failed take's line is about 1915 px of 1920); alone, each keeps its note
      const ta = takeRow();
      if (HOST.xr.setFps) {
        const fo = fpsOn();
        button(S, 'fps', x, y, bw, 60, fo ? 'Frame rate: on' : 'Frame rate: off', () => HOST.xr.setFps(!fo), { on: fo });
        // (v264: greyed for a reason, its reason in the button's place; a take that failed, its reason on a line below)
        if (ta && !ta.fn && ta.why) note(ta.note, y);
        else if (ta) button(S, 'takeall', x + bw + 16, y, bw, 60, ta.label, ta.fn, { on: ta.on, px: 22 });
        else note('This headset\'s own: frames a second, triangles and draw calls', y);
        y += 76;
        if (ta && ta.fn && ta.why) { ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, ta.note, w - 8), x + 4, y + 2); y += 30; }
      } else if (ta) {
        button(S, 'takeall', x, y, bw, 60, ta.label, ta.fn, { on: ta.on, px: 22 });
        note(ta.note, y);
        y += 76;
      }
      // your own body when you look down (My body, v164: HOST.xr.body, this headset's own, never the room's; off by default)
      if (HOST.xr.setBody) {
        const mb = myBody();
        button(S, 'mybody', x, y, bw, 60, mb ? 'My body: on' : 'My body: off', () => HOST.xr.setBody(!mb), { on: mb, px: 23 });
        note(HOST.mode === 'immersive-ar' ? 'In VR only: in AR you see your own' : 'Your own body when you look down, in VR. This headset\'s own', y);
        y += 76;
      }
      // Sharp text (v174, on by default v175: layer, in Quest Browser v176; on this tab since v177, the Debug tab before;
      // index.html, HOST.xr.sharp): the story's panels and the menu as WebXR layers, this headset's own; each press the
      // next value, live in a session that has the layers (layer, for text and off; in front from the next session),
      // else from the next one
      if (HOST.xr.setSharp) {
        const sh = HOST.xr.sharpState(), sv = HOST.xr.sharps();
        button(S, 'sharp', x, y, bw, 60, 'Sharp text: ' + (SHARP_SAY[sh.v] || sh.v), !sh.can ? null : sh.dropped && sh.v !== 'off' && !sh.live && HOST.xr.layersAgain ? () => HOST.xr.layersAgain() : () => HOST.xr.setSharp(sv[(sv.indexOf(sh.v) + 1) % sv.length]), { px: 23, on: sh.can && sh.v !== 'off' });
        note(sharpLine(sh), y);
        y += 76;
      }
      // developer mode (HOST.dev, this device's own): what is new in this release and what to test, as each session starts
      if (HOST.dev && HOST.dev.set) {
        const dv = devOn();
        button(S, 'devmode', x, y, bw, 60, dv ? 'Developer mode: on' : 'Developer mode: off', () => HOST.dev.set(!dv), { on: dv, px: 22 });
        note('What is new and what to test, as each session starts', y);
        y += 76;
      }
      // your menu shown to the people at your circle while it is open, to explain it to them (this headset's own, never the
      // room's: MSH)
      button(S, 'menushare', x, y, bw, 60, MSH.on ? 'My menu: my circle' : 'My menu: only me', () => setMenuShare(!MSH.on), { on: MSH.on, px: 23 });
      note(!C.code ? 'In a shared room: shown to the people at your circle' : MSH.on ? menuShareSays() : 'Only you see it. This headset\'s own', y);
      y += 76;
      // real-world occlusion in AR (occlusion.js): what real things hide (what the headset's depth sees, people, hands,
      // furniture, and with the room scan its walls and furniture too), each press the next; this headset's own, unless
      // the story on show asks for its own (a studio scene). Then Smooth edges (v195, in AR only, on by default since v196).
      // v327: while AR's ladder asks for less (index.html, HOST.xr: no depth, no room scan) the note says so alone (its two
      // lines; then, in the session asked for less, to enter AR again), and a press only asks for everything again
      // (HOST.xr.arAgain), keeping the mode, as Sharp text's does after a drop; else it steps the mode (AR's strikes forgotten)
      if (HOST.occlusion && HOST.occlusion.set) {
        const O = HOST.occlusion, om = O.own(), nx = O.next(om), ov = O.over(), lt = O.less ? O.less() : '', ag = !!lt && !!(HOST.xr.arLess && HOST.xr.arLess());
        button(S, 'occl', x, y, w, 60, 'Real world hides: ' + O.say(om), () => { if (HOST.xr.arAgain) HOST.xr.arAgain(); if (!ag) O.set(nx); }, { on: om !== 'off', tog: !ag && nx === 'off', px: 23 });
        y += 68;
        ctx.font = FONT(21); ctx.fillStyle = MUTED;
        y += wrapText(ctx, lt || (ov ? 'This scene asks for its own: ' + O.say(ov) + '. Yours again in the next story.' : (!O.ar() ? 'Only in AR. ' : '') + (O.note ? O.note(om) : '') + ' This headset\'s own.'), x + 4, y, w - 8, 28, 2) + 14;
        if (O.setSmooth && O.ar()) {
          const so = O.smooth();
          button(S, 'occlsmooth', x, y, bw, 60, 'Smooth edges: ' + (so ? 'on' : 'off'), () => O.setSmooth(!so), { on: so, px: 23 });
          note(OCCL_SMOOTH_NOTE, y);
          y += 76;
        }
      }
      // the story on show's panels (shown, controls only, hidden: each press the next), that story's alone; in a room its
      // station's, for everyone at that circle. No row on the Stories screen or away from a station (no story on show)
      const pk = showing(), pm = pk ? HOST.panels.get(pk) : '';
      if (pm) {
        button(S, 'panels', x, y, bw, 60, 'Panels: ' + PANELS_SAY[pm], () => HOST.panels.set(pk, HOST.panels.next(pk)), { on: pm === 'shown' });
        ctx.font = FONT(21); ctx.fillStyle = MUTED;
        wrapText(ctx, C.code ? 'Panels for this circle, the rest for the room' : 'Panels: for ' + ((meta(pk) || {}).title || 'this story') + ' only', x + bw + 16, y + 2, bw, 28, 2);
        y += 76;
      } else if (C.code) {
        ctx.font = FONT(21); ctx.fillStyle = MUTED;
        ctx.fillText(fit(ctx, 'Labels, Cards, Moving and Sound effects: for everyone here', w), x, y - 4); y += 30;   // (Subtitles, Sound and Narration are this headset's own)
      }
      // the sound on this headset (its mute in a headset session: on until turned off there, v124; the owner, 8 November
      // 2026: "in ar and vr default to sounds but no narration"; this headset's own; a press here counts as a tap, so it
      // starts the engines too), then sound effects (sfx.js; in a room the room's, for everyone in it, pages too, else this
      // headset's own: the owner, 30 October 2026) and the narration (this headset's own: off until turned on, then
      // remembered; in a room the room's until changed here, then this headset's until the lobby or a press of Narration
      // for everyone, on the Circles tab). The effects' volume (each press the next step) is always this headset's own
      const mu = !!HOST.audio.muted;
      button(S, 'set:sound', x, y, bw, 60, mu ? 'Sound: off' : 'Sound: on', () => (HOST.audio.mute ? HOST.audio.mute(!mu) : HOST.audio.toggle()), { on: !mu, px: 23 });
      note(mu ? 'Nothing plays on this headset until it is on' : 'This headset\'s own: narration and effects', y);
      y += 76;
      if (HOST.sfx) {
        const so = HOST.sfx.on(), vo = !HOST.xr.voice || HOST.xr.voice();
        button(S, 'sfx', x, y, bw, 60, so ? 'Sound effects: on' : 'Sound effects: off', () => HOST.sfx.set(!so), { on: so, px: 23 });
        if (HOST.xr.setVoice) button(S, 'voice', x + bw + 16, y, bw, 60, vo ? 'Narration: on' : 'Narration: off', () => HOST.xr.setVoice(!vo), { on: vo, px: 23 });
        y += 76;
        button(S, 'sfxvol', x, y, bw, 60, 'Effects volume: ' + Math.round(HOST.sfx.volume() * 100) + '%', () => HOST.sfx.setVolume(HOST.sfx.nextVolume()), { px: 22 });
        ctx.font = FONT(21); ctx.fillStyle = MUTED; wrapText(ctx, C.code ? 'Volume and Narration: this headset\'s own (until the lobby); Sound effects: the room\'s' : 'The volume: this headset\'s own', x + bw + 16, y + 2, bw, 28, 2);
        y += 76;
      }
      // the room's live sound (v162: from the output page; this headset's own, each press the next of auto, on, off)
      if (C.code) {
        const la = liveAvail();
        button(S, 'live', x, y, bw, 60, "Room's live sound: " + LV.mode, la ? () => setLiveMode(liveNext()) : null, { px: 22, on: la && LV.mode !== 'off', dis: !la });
        ctx.font = FONT(21); ctx.fillStyle = MUTED; wrapText(ctx, la ? LIVE_SHORT[LV.mode] + (liveSound().playing ? ': playing now' : '') : 'Rooms on a relay only', x + bw + 16, y + 2, bw, 28, 2);
        y += 76;
      }
      // the studio: outside a room it opens (your own scenes); in a room it puts its circle at your feet, facing your way
      // (the room's one moved here when it has one), as Add does: not while the circles are locked. Its note beside it
      // (the design room's button stood on its left until v217, when the design room was parked)
      const pgk = Object.keys(PAGE_ROW)[0], sz = pageRow(pgk);
      button(S, pgk, x, y, bw, 60, sz.label, sz.fn, { px: 24, color: sz.col || '#e6d3b8' });
      ctx.font = FONT(21); ctx.fillStyle = MUTED;
      y += Math.max(68, wrapText(ctx, sz.note, x + bw + 16, y + 2, bw, 28, 2)) + 14;
      finish(y);
      return;
    }
    if (PNL.tab === 'debug') {
      // Sound check: in place of the rest of the tab
      if (PNL.page === 'sound') { finish(soundPage(S, x, y, w)); return; }
      // what is new in this release (developer mode, HOST.dev): likewise
      if (PNL.page === 'news') { finish(newsPage(S, x, y, w)); return; }
      // the developer notebook's notes (developer mode, HOST.notes): likewise
      if (PNL.page === 'notes') { if (devOn() && HOST.notes) { finish(notesPage(S, x, y, w)); return; } notesRelease(); PNL.page = 'main'; }
      // the release's test list (developer mode, HOST.notes.checks): likewise
      if (PNL.page === 'checks') { if (devOn() && HOST.notes && HOST.notes.checks) { finish(checksPage(S, x, y, w)); return; } PNL.page = 'main'; }
      // Everyone into one story (developer mode, in a room): likewise
      if (PNL.page === 'same') { if (devOn() && C.code) { finish(samePage(S, x, y, w)); return; } PNL.page = 'main'; }
      // presenter mode's people (PR: who presents), a page of the one-story page while presenter mode holds
      if (PNL.page === 'pres') { if (devOn() && C.code && presNow()) { finish(presPage(S, x, y, w)); return; } PNL.page = devOn() && C.code ? 'same' : 'main'; }
      // the stories switched off at the room's circles (AC: developer mode, in a room): likewise
      if (PNL.page === 'off') { if (devOn() && C.code) { finish(soffPage(S, x, y, w)); return; } PNL.page = 'main'; }
      // Places and areas (v328: a page of its own, so the tab stays within its 1,920 px): the places this headset keeps,
      // each with Forget (two presses; this room's is Forget calibration), how many anchors a calibration makes from now on,
      // the places dropped, and the room's areas with Forget area; Back. Join ABC, when offered, on both
      if (PNL.page === 'places') {
        ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText('Places and areas', x, y);
        button(S, 'places:back', x + w - 160, y - 8, 160, 48, 'Back', () => { PNL.page = 'main'; }, { px: 21 });
        y += 52;
        if (PLC.offer && PLC.offer !== C.code) {
          const oc = PLC.offer;
          button(S, 'placejoin', x, y, w, 60, 'Join ' + oc + ': you are standing in its place', () => placeJoin(oc, 'hand'), { px: 23, color: '#ffb43b' });
          y += 76;
        }
        ctx.font = FONT(22); ctx.fillStyle = MUTED;
        const aCap = placeCap(), used = PLC.list.reduce((n, q) => n + placeN(q), 0);
        ctx.fillText(fit(ctx, 'Places on this headset: ' + PLC.list.length + (PLC.list.length ? ` · ${used} of ${aCap} anchors` : ' (calibrate in a room to keep one)'), w), x, y); y += 40;
        for (const p of PLC.list.slice(0, 8)) {
          const on = !!C.code && p === R.saved, id = p.code + (p.pair ? '|' + p.pair : ''), fa = placeArmed(id);
          const h = (Date.now() - p.at) / 3600000, when = h < 1 ? 'this hour' : h < 24 ? Math.floor(h) + ' h ago' : h < 48 ? 'yesterday' : Math.floor(h / 24) + ' days ago';
          const here1 = p.code && PLC.here === p.code && (p.code !== C.code || (PLC.hereArea || '') === (p.pair || ''));
          const t = (p.code ? cap(roomSay(p.code, keptName(p.code))) : 'No room yet') + (p.pair ? ' · ' + (p.an || areaName(p.pair)) + ' (' + spotLetters(p).join(' ') + ')' : '') + (on ? ' · in use' : here1 ? ' · you are in it' : '') + ' · ' +
            (placeKept(p) ? (nOf(p) === 1 ? 'one anchor' : 'two anchors') : 'this session only') + ' · ' + when;
          ctx.font = FONT(21, on ? 700 : 400); ctx.fillStyle = on ? CYAN : INK; ctx.fillText(fit(ctx, t, w - 196), x, y + 15);
          button(S, 'placeforget:' + (p.code || '-') + (p.pair ? '|' + p.pair : ''), x + w - 180, y, 180, 52, fa ? 'Sure? Again' : 'Forget', () => placeForgetAsk(id), { px: 20, color: fa ? '#ffb43b' : undefined, on: fa });
          y += 62;
        }
        // (the anchor budget, v131: a line in place of v130's setting)
        ctx.font = FONT(21); ctx.fillStyle = MUTED;
        y += wrapText(ctx, `A new place keeps two anchors; past ${aCap} in all, the places made first keep one each (at their first cross), then the place used least recently goes.`, x, y, w, 28, 2) + 10;
        for (const o of PLC.dropped.slice(0, 3)) { ctx.fillStyle = AMBER; ctx.fillText(fit(ctx, `Dropped: room ${o.code}'s ${o.name} (${o.why === 'gone' ? 'the area was forgotten' : 'spots A and B taped again'})`, w), x, y); y += 30; }
        // the room's areas (v131): their letters and names, who measured each, and Forget area (two presses: its tombstone)
        if (C.code) {
          const as = areaList();
          ctx.font = FONT(22); ctx.fillStyle = MUTED;
          ctx.fillText(fit(ctx, as.length ? `Areas in this room: ${as.length + (area1() ? 1 : 0)} (spots A and B, and ${as.map(A => A.L.join(' ')).join(', ')})` : 'Areas in this room: spots A and B only (more under Room setup, Areas)', w), x, y); y += 40;
          for (const A of as) {
            const fa = AF.id === A.id && performance.now() < AF.until, m = member(A.by), who = A.by === C.id ? 'you' : (m && m.name) || 'someone';
            ctx.font = FONT(21); ctx.fillStyle = areaStale(A) ? AMBER : INK;
            ctx.fillText(fit(ctx, `${A.L.join(' ')} · ${A.name} · measured by ${who}` + (areaStale(A) ? ' · stale: measure again' : ''), w - 196), x, y + 15);
            button(S, 'areaforget:' + A.id, x + w - 180, y, 180, 52, fa ? 'Sure? Again' : 'Forget area', () => areaForgetAsk(A.id), { px: 20, color: fa ? '#ffb43b' : undefined, on: fa });
            y += 62;
          }
        }
        finish(y + 10);
        return;
      }
      // the room's alignment: calibrate, re-align, here or elsewhere, the shared space and the frame it rests on
      label('Alignment');
      const cal = R.state === 'mark-a' || R.state === 'mark-b';
      if (!C.code || askHere()) {
        ctx.font = FONT(22); ctx.fillStyle = MUTED;
        ctx.fillText(fit(ctx, !C.code ? 'Only in a shared room: start or join one under Circles.' : 'First answer the question under Circles.', w), x, y); y += 40;
      } else {
        ctx.font = FONT(22); ctx.fillStyle = MUTED;
        ctx.fillText(fit(ctx, C.local ? 'On this headset only: ' + whyLocal() + '.' : here() ? 'You are in the room with the others.' : 'You are elsewhere: the stations stand round you.', w), x, y); y += 36;
        // Calibrate, Re-align (this headset lines up again from the start) and, with others, Check here (Touch the spot:
        // the room setup guide's check) and here or elsewhere (below)
        const b3 = C.local ? bw : (w - 32) / 3, ag = !!R.again;
        if (here()) button(S, 'cal', x, y, b3, 60, cal ? 'Stop calibrating' : 'Calibrate', guideCal, { on: cal, px: C.local ? 24 : 22 });
        else button(S, 'cal', x, y, b3, 60, 'Calibrate', null, { px: 22 });
        button(S, 'realign', x + b3 + 16, y, b3, 60, ag ? 'Re-aligning...' : 'Re-align', R.session && !cal ? () => realignNow() : null, { on: ag, px: C.local ? 24 : 22 });
        if (!C.local) button(S, 'check', x + 2 * (b3 + 16), y, b3, 60, CK.arm ? 'Stop checking' : 'Check here', CK.arm || canCheck() ? () => checkArm(!CK.arm) : null, { on: CK.arm, px: 22 });
        y += 76;
        const cs = C.local ? null : checkState();   // (what the check says: waiting, the distance and its colour)
        if (cs && cs.text) { ctx.font = FONT(21); ctx.fillStyle = cs.col; y += wrapText(ctx, cs.text, x, y, w, 28, 2) + 10; }
        if (here()) {
          ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, sharedLine(), w), x, y); y += 30;
          const fl = versionNote() || scanNote() || fullNote() || floorNote(), src = fl || sourceLine();   // a floor that differs matters more than what the frame rests on
          if (src) { ctx.fillStyle = fl || R.notJoined || (!own() && (!R.sharedAlign || splitHere())) || (own() && R.reenter) || (R.cmp && (R.cmp.d > 0.05 || R.cmp.a > 2)) ? '#ffb43b' : MUTED; ctx.fillText(fit(ctx, src, w), x, y); y += 30; }
          y += 4;
          // (with a relay that serves the page, a third: a fresh shared space for everyone, two presses)
          const fa = forgetArmed(), fr = canFresh(), fx = freshArmed(), c3 = fr ? (w - 32) / 3 : bw, px = fr ? 20 : 22;
          button(S, 'forget', x, y, c3, 56, fa ? 'Forget? Press again' : 'Forget calibration', R.saved || R.frame ? forgetAsk : null,
            { px, color: fa ? '#ffb43b' : undefined, on: fa });
          button(S, 'sharedalign', x + c3 + 16, y, c3, 56, R.sharedAlign ? 'Shared space: on' : 'Shared space: off', () => setSharedAlign(!R.sharedAlign),
            { px, on: R.sharedAlign });
          if (fr) button(S, 'fresh', x + 2 * (c3 + 16), y, c3, 56, fx ? 'Sure? Press again' : 'Fresh shared space', freshAsk, { px, color: fx ? '#ffb43b' : undefined, on: fx });
          y += 72;
        }
        if (!C.local) {   // (in the room with the others, or elsewhere: the stations stand round you)
          button(S, 'here', x, y, bw, 56, here() ? 'I am elsewhere' : 'I am in the room', () => setHere(!here()), { px: 21 });
          ctx.font = FONT(21); ctx.fillStyle = MUTED; wrapText(ctx, here() ? 'The steps for lining up: Room setup, under Circles' : 'Elsewhere: nothing to line up', x + bw + 16, y + 2, bw, 27, 2);
          y += 72;
        }
      }
      // places (v130): the room this headset stands in, offered when it is not the one joined; then, since v328, one row
      // that opens the page above (the places kept and the room's areas, each with its Forget), its counts beside it
      line();
      label('Places');
      if (PLC.offer && PLC.offer !== C.code) {
        const oc = PLC.offer;
        button(S, 'placejoin', x, y, w, 60, 'Join ' + oc + ': you are standing in its place', () => placeJoin(oc, 'hand'), { px: 23, color: '#ffb43b' });
        y += 76;
      }
      {
        const aCap = placeCap(), used = PLC.list.reduce((n, q) => n + placeN(q), 0), na = C.code ? areaList().length : 0, np = PLC.list.length;
        button(S, 'places', x, y, bw, 56, 'Places and areas', () => { PNL.page = 'places'; }, { px: 21 });
        note(`${np} ${np === 1 ? 'place' : 'places'}, ${used} of ${aCap} anchors` + (C.code ? ` · ${na ? na + (na === 1 ? ' area' : ' areas') + ' and A, B' : 'spots A, B only'} here` : '') + (PLC.dropped.length ? ' · some dropped' : ''), y);
        y += 72;
      }
      line();
      // this headset's own: whose figures it draws (people at your circle only, or everyone: for debugging) and how (whole
      // bodies, v164, or heads and hands), Sound check; three to the row (the tab stays as tall as it was)
      label('This headset');
      const pa = peopleAll(), bo = bodiesOn(), b3h = (w - 32) / 3;
      button(S, 'people', x, y, b3h, 56, pa ? 'People: everyone' : 'People: same circle', () => setPeopleAll(!pa), { px: 19, on: !pa });
      button(S, 'bodies', x + b3h + 16, y, b3h, 56, bo ? (BOD.can === false ? 'Bodies: heads only' : 'Bodies: on') : 'Bodies: off', () => setBodiesOn(!bo), { px: 20, on: bo });
      button(S, 'sound', x + 2 * (b3h + 16), y, b3h, 56, 'Sound check', () => { PNL.page = 'sound'; }, { px: 21 });
      y += 72;
      // the PC's trackers as small pucks where they are in the room (this headset's own, kept; v126) and beside it (v328: one
      // row, the lines under both, so the tab fits) the refresh rate this headset asks for (v136, HOST.xr.hz: kept; each press
      // the next rate the session lists), greyed where the browser has no frame-rate API
      const ts = TRK.show, H = HOST.xr.hzState ? HOST.xr.hzState() : null;
      button(S, 'trackers', x, y, bw, 56, ts ? 'Trackers: shown' : 'Trackers: hidden', () => trkShow(!ts), { px: 21, on: ts });
      if (H) { const can = !!(H.api && H.list && H.list.length); button(S, 'hz', x + bw + 16, y, bw, 56, 'Refresh rate: ' + (can && H.asked ? H.asked : H.want) + ' Hz', can ? () => HOST.xr.setHz(hzNext(H)) : null, { px: 21 }); }
      y += 64;
      ctx.font = FONT(21); ctx.fillStyle = MUTED;
      ctx.fillText(fit(ctx, (H ? 'Refresh rate: ' + hzLine(H) + ' · ' : '') + 'Trackers: ' + trkMenuLine(), w), x, y); y += 36;
      // two developer experiments, fixed foveation (from the next frame) and the resolution (from the next session), each
      // press the next value; their line under them (one line since v328)
      if (HOST.xr.setFov && HOST.xr.setScale) {
        const fv = HOST.xr.fov(), fs = HOST.xr.fovs(), sc = HOST.xr.scale(), ss = HOST.xr.scales(), fn = HOST.xr.fovNow(), sn = HOST.xr.scaleNow(), Q = aqNow();
        // (v137, with the shell's automatic quality: both start on auto, which follows the ladder of HOST.xr.aq(); a value pressed wins over it)
        button(S, 'fov', x, y, bw, 56, 'Foveation: ' + (fv === 'story' ? 'the story\'s' : fv), () => HOST.xr.setFov(fs[(fs.indexOf(fv) + 1) % fs.length]), { px: 21, on: fv !== 'story' && fv !== 'auto' });
        button(S, 'scale', x + bw + 16, y, bw, 56, 'Resolution: ' + (sc === 'auto' ? 'auto' : Math.round(sc * 100) + ' %'), () => HOST.xr.setScale(ss[(ss.indexOf(sc) + 1) % ss.length]), { px: 21, on: sc !== 'auto' && sc !== 1 });
        y += 64;
        ctx.font = FONT(21); ctx.fillStyle = MUTED;
        ctx.fillText(fit(ctx, (fv === 'story' ? 'Foveation as the story sets it' : fv === 'auto' ? 'Foveation ' + (Q ? 'auto' + (Q.auto ? ', ' + Q.fov : ', as the story sets it') : 'auto') : 'Foveation ' + fv) + (fn !== null ? ' (now ' + Math.round(fn * 100) / 100 + ')' : '') +
          '. Resolution from the next session' + (sn !== sc && sc !== 'auto' ? ' (this one ' + Math.round(sn * 100) + ' %)' : sc === 'auto' && sn !== 1 ? ' (this one ' + Math.round(sn * 100) + ' %)' : '') + '. Experiments.', w), x, y); y += 36;
        if (HOST.xr.setAuto) {
          const au = Q ? !!Q.auto : true;
          button(S, 'aq', x, y, bw, 56, 'Automatic quality: ' + (au ? 'on' : 'off'), () => HOST.xr.setAuto(!au), { px: 21, on: au });
          note(aqLine(Q), y);
          y += 72;
        }
      }
      // (three.js stage 1, plan row TJ; developer mode only) which three.js this headset loads from its next page load, r187
      // (the default since the flip, step 10) or r128 (HOST.dev.three: index.html's chooser reads it before three.js), and
      // Reload now behind a second press; the row reads three.js: r187 (default) or r128 (after a reload), lit while r128 is
      // chosen; the page's own line in developer mode is #devThree. This headset's own: never the room's
      if (devOn() && HOST.dev && HOST.dev.three) {
        const t3 = HOST.dev.three();
        button(S, 'three', x, y, bw, 56, HOST.dev.words3(), () => HOST.dev.set3(t3.next === '187' ? '128' : '187'), { px: 21, on: t3.next === '128' });
        button(S, 'threego', x + bw + 16, y, bw, 56, t3.armed ? 'Reload now? Press again' : 'Reload now', t3.pending ? () => HOST.dev.reload3() : null, { px: 21, color: t3.armed ? '#ffb43b' : undefined, on: t3.armed, tog: null });
        y += 66;
      }
      // what is new in this release and what to test (whatsnew.json), any time; developer mode shows it as a session starts
      if (HOST.dev && HOST.dev.load) {
        const ckOn = !!(devOn() && HOST.notes && HOST.notes.checks);
        // (developer mode: the notebook's notes beside it, and the release's test list on the same row, three to the row then
        // (tools/bench/SPEC.md 28.4); since v328 without the line under them, so the tab fits)
        if (devOn() && HOST.notes) {
          if (ckOn) {
            const b3w = (w - 32) / 3;
            button(S, 'whatsnew', x, y, b3w, 56, 'What is new', () => devOpen('hand'), { px: 22 });
            button(S, 'notes', x + b3w + 16, y, b3w, 56, 'Notes', () => notesOpen(), { px: 22 });
            button(S, 'checks', x + 2 * (b3w + 16), y, b3w, 56, 'Test list', () => checksOpen(), { px: 22 });
          } else {
            button(S, 'whatsnew', x, y, bw, 56, 'What is new', () => devOpen('hand'), { px: 23 });
            button(S, 'notes', x + bw + 16, y, bw, 56, 'Notes', () => notesOpen(), { px: 23 });
          }
          y += 66;
        } else {
          button(S, 'whatsnew', x, y, bw, 56, 'What is new', () => devOpen('hand'), { px: 23 });
          note('This release: what changed and what to test', y);
          y += 72;
        }
      }
      // developer mode: the performance run (perfrun.js, v228: the run-through and the hands-on test, started here, the menu
      // closing so it is not measured, or stopped), Record a run (run logs, notes.js; tools/notes/SPEC.md "Run logs": frame
      // times a second, sent to the relay; v237: a switch, on by itself in developer mode where a relay takes logs) and the
      // headset bench (bench.js, v232), two to a row, then one line for whichever of them runs (v328: so the tab fits)
      if (devOn()) {
        const P = HOST.perfRun, ps = P ? nz(() => P.state(), null) : null, pon = !!(ps && (ps.on || ps.want || ps.paused));
        const go = k => { menuOpen(false, 'perf'); HOST.mods.load('perfRun').then(M => { if (!M) return; if (k === 'stop') M.stop('stopped from the menu'); else M.start({ part: k }); }); };
        // (v330: three to the row, Bench mode beside them, so Record every device shares the next row with Record a run and
        // the tab grows no taller)
        // (the developer tools as folders, plan row MR, row 10, step 4: the performance run's two only while the extras'
        // index lists it, extras/perfrun/; without it Bench mode stands first and the line below names the run no more)
        const Bn = HOST.bench, bon = !!(Bn && Bn.on()), b3 = (w - 32) / 3, prl = !!(HOST.extras && HOST.extras.listed && HOST.extras.listed('perfRun'));
        if (prl) button(S, 'perfrun', x, y, b3, 56, pon ? 'Stop the run' : 'Performance run', () => go(pon ? 'stop' : 'run'), { px: 19, on: pon, tog: null });
        if (prl) button(S, 'handson', x + b3 + 16, y, b3, 56, 'Hands-on test', pon ? null : () => go('hands'), { px: 19, tog: null });
        button(S, 'bench', prl ? x + 2 * (b3 + 16) : x, y, b3, 56, 'Bench mode: ' + (bon ? 'on' : 'off'), () => HOST.mods.load('bench').then(M => { if (M) M.set(!M.on(), 'bench mode was switched off from the menu'); }), { px: 19, on: bon });
        y += 66;
        const RN = HOST.notes && HOST.notes.run ? HOST.notes : null, rs = RN ? RN.runState() : null, ron = !!(rs && rs.on), ro = recOn();
        if (RN) button(S, 'runlog', x, y, bw, 56, 'Record a run: ' + (ron ? (rs.rec ? 'the room\'s' : rs.auto ? 'by itself' : 'on') : 'off'), () => (RN.runSwitch ? RN.runSwitch() : RN.run(!ron)), { px: 21, on: ron });
        button(S, 'recall', RN ? x + bw + 16 : x, y, bw, 56, 'Record every device: ' + (ro ? 'on' : 'off'), C.code ? () => recSet(!ro, 'menu') : null, { px: 20, on: ro });
        y += 64;
        const runSay = !rs ? '' : ron ? (rs.err ? 'Run not sent yet: ' + rs.err : rs.id ? 'Run ' + rs.id + ', ' + rs.sent + (rs.sent === 1 ? ' part' : ' parts') + ' sent' : 'Starting the run on the relay...')
          : rs.ended ? (rs.queued ? 'Last run: ' + rs.queued + ' parts still to send' + (rs.err ? ' (' + rs.err + ')' : '') : 'Last run ' + (rs.id || '') + ' sent') : '';
        const dl = [ps && ps.line ? ps.line : '', ro ? recSay() : '', runSay, bon ? nz(() => Bn.line(), '') : ''].filter(Boolean).join(' · ') ||
          (prl ? 'Performance run: every story by itself. ' : '') + 'Bench mode: tests from the cloud. Record every device: the room\'s run logs.';
        ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, dl, w), x, y); y += 36;
        // the room for everyone (in a room): Everyone into one story (its page in place of the tab), Reset everyone's
        // settings (v328: two presses; every other headset in the room back to the defaults, developer mode off) and
        // Defaults on joining (v328: every headset that joins starts from the defaults), the line beside the switch
        const sk = sameKey(), ra = resetArmed(), fo = freshOn();
        button(S, 'same', x, y, bw, 56, sk ? 'One story: on' : 'Everyone into one story', C.code ? () => sameOpen() : null, { px: 21, on: !!sk, tog: null });
        button(S, 'resetall', x + bw + 16, y, bw, 56, ra ? 'Sure? Press again' : 'Reset everyone\'s settings', C.code ? () => resetAsk('menu') : null, { px: ra ? 21 : 20, color: ra ? '#ffb43b' : undefined, on: ra, tog: null });
        y += 66;
        // (v329: Join and leave sounds beside it, the room's for everyone; the two notes one line under them, so the tab fits)
        const hu = !!(C.code && hushKey());
        button(S, 'freshjoin', x, y, bw, 56, 'Defaults on joining: ' + (fo ? 'on' : 'off'), C.code ? () => freshSet(!fo, 'menu') : null, { px: 20, on: fo });
        button(S, 'hush', x + bw + 16, y, bw, 56, 'Join and leave sounds: ' + (hu ? 'off' : 'on'), C.code ? () => hushSet(!hu, 'menu') : null, { px: 20, on: !hu });
        y += 66;
        ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, defSay() + (C.code ? ' \u00b7 ' + hushSay() : ''), w), x, y); y += 36;
      }
      // what to tell someone helping: the release, the room's connection, the browser, the frame rate. Drawn here, and
      // then line by line as they change (stripStep, v136: the frame rate and the round trip change every second or so,
      // and the whole menu went to the GPU each time, 5.5 MB with its mipmaps)
      const sy = Math.ceil(y), DL = debugLines();
      PNL.strip = { x, y: sy, w, lh: STRIP.lh, lines: DL.slice() };
      DL.forEach((l, k) => stripText(ctx, l, x, sy + k * STRIP.lh, w));
      finish(sy + DL.length * STRIP.lh + 18);
      return;
    }
    // Circles: a room's code typed in (a keypad: headsets cannot type), in place of the rest of the tab
    if (PNL.page === 'code') { finish(codePage(S, x, y, w)); return; }
    // the relay's password likewise (while the relay wants one)
    if (PNL.page === 'pass') { if (authAsk() || (PNL.home && homeOffer())) { finish(passPage(S, x, y, w)); return; } PNL.page = 'main'; PNL.pass = ''; PNL.home = false; }
    // the room setup guide's pages, likewise (only for a headset in the room with the others: else the tab as ever)
    if (PNL.page === 'guide') { if (guideOn()) { finish(guidePage(S, x, y, w)); return; } PNL.page = 'main'; }
    // the shared room: its code, how many are in it, the connection
    const n = C.members.length, rnm = C.code ? roomName() : '', tail = C.local ? 'this headset' : `${n} ${n === 1 ? 'person' : 'people'}`;
    const title = !C.code ? 'Shared room' : C.local ? `Room ${C.code} · this headset` : `Shared room ${C.code} · ${n} ${n === 1 ? 'person' : 'people'}`;
    if (rnm) {
      // (a named room: its name first, bold; the code and the people small beside it)
      const hw = w - 216, rest = ` ${C.code} \u00b7 ${tail}`;
      ctx.font = FONT(22); const rw = Math.min(ctx.measureText(rest).width, hw - 120);
      ctx.font = FONT(28, 700); const nt = fit(ctx, rnm, hw - rw), nw = ctx.measureText(nt).width;
      ctx.fillStyle = CYAN; ctx.fillText(nt, x, y);
      ctx.font = FONT(22); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, rest, hw - nw), x + nw, y + 5);
      PNL.head = `${rnm}${rest}`;
    } else {
      ctx.font = FONT(28, 700); ctx.fillStyle = C.code ? CYAN : INK; ctx.fillText(fit(ctx, title, C.code ? w - 216 : w), x, y);
      PNL.head = title;
    }
    if (C.code) button(S, 'codepage', x + w - 200, y - 8, 200, 48, 'Another room', () => { PNL.page = 'code'; PNL.code = ''; }, { px: 21 });   // (by its code)
    y += 40;
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    // (how this headset lines up: here, or in the Room setup row below for a headset in the room with the others)
    ctx.fillText(fit(ctx, C.code ? connLine() + (R.status() && !guideOn() ? ' · ' + R.status() : '') : C.relay ? 'Join others in a room' : 'Place the stories in your room', w), x, y); y += 42;
    // (in developer mode one line, so the tab with every developer row stays within its 1,920 px: v328; the page's Shared
    // dialog shows it whole)
    if (C.note) { ctx.font = FONT(23); ctx.fillStyle = '#ffb43b'; y += wrapText(ctx, C.note, x, y, w, 31, devOn() ? 1 : 3) + 10; }
    // Update the room (v136): every device here reloads into the newest version, one after another (two presses; never
    // refused by a lock; never from a camera)
    if (C.code && !camMode()) {
      const rn = roomName();
      ctx.font = FONT(22, 700);
      button(S, 'room:name', x, y, bw, 56, rn ? 'Name: ' + fit(ctx, rn, bw - 90) : 'Name this room', () => nameAsk(), { px: 22 });
      ctx.font = FONT(20); ctx.fillStyle = MUTED; wrapText(ctx, `For everyone here. The code stays ${C.code}.`, x + bw + 16, y, bw, 26, 2);
      y += 72;
    }
    if (reloadCan()) {
      const ra = reloadArmed();
      button(S, 'room:reload', x, y, bw, 56, reloadLabel(), RL.busy ? null : () => reloadAsk('menu'), { px: ra ? 19 : 22, color: ra ? '#ffb43b' : undefined, on: ra });
      ctx.font = FONT(20); ctx.fillStyle = MUTED; wrapText(ctx, reloadWhat(), x + bw + 16, y, bw, 26, 3);
      y += 82;
    }
    // the relay wants its password (no room starts or is joined there without it): its keypad page. A headset that has it
    // already (typed on its 2D page before VR) never sees this
    if (authAsk()) {
      ctx.font = FONT(23); ctx.fillStyle = AUTH.state === 'need' || AUTH.state === 'checking' ? INK : '#ffb43b';
      y += wrapText(ctx, AUTH_TEXT + ' ' + (AUTH.state === 'need' ? 'Enter it once on this headset.' : authLine()), x, y, w, 31, 2) + 10;
      button(S, 'pass', x, y, w, 62, 'Relay password', () => { PNL.page = 'pass'; PNL.pass = ''; PNL.home = false; }, { primary: true, px: 25 });
      y += 78;
    } else if (!C.code && homeOffer()) {
      // the relay this page offers (the main site's), out of a room while no relay is in use: its password, once
      const bad = !!HOME.state && HOME.state !== 'checking';
      ctx.font = FONT(23); ctx.fillStyle = bad ? '#ffb43b' : INK;
      y += wrapText(ctx, bad ? homeLine() : 'Rooms run peer to peer here. With the relay\'s password they run on the relay.', x, y, w, 31, 2) + 10;
      button(S, 'homepass', x, y, w, 62, 'Relay password', () => { PNL.page = 'pass'; PNL.pass = ''; PNL.home = true; }, { px: 25 });
      y += 78;
    }
    if (!C.code) {
      // rooms on this network first (and the room used last, when it is not joined by itself here: Start again), then the
      // relay's other open rooms and the rooms kept here (six rows at most in all, so a note above them still leaves room
      // for You below)
      const near = (C.near || []).slice(0, 3), off = offer(), left = 6 - near.length - (off ? 1 : 0);
      const rooms = (C.rooms || []).filter(r => !near.some(o => o.code === r.code)).slice(0, C.relay ? Math.min(3, Math.max(1, left - 1)) : 0);
      const kept = localRooms().filter(r => !rooms.some(o => o.code === r.code) && !near.some(o => o.code === r.code) && !(off && off.code === r.code)).slice(0, Math.max(0, left - rooms.length - (C.relay && !rooms.length ? 1 : 0)));
      label('On this network');
      if (off) {
        if (off.name) rowName(ctx, x, y, w - 236, off.name, off.code, 'Used ' + ago(off.at) + '; ' + offerWhy(off));
        else {
          ctx.font = FONT(30, 700); ctx.fillStyle = INK; ctx.fillText(off.code, x, y + 8);
          ctx.font = FONT(21); ctx.fillStyle = MUTED;
          wrapText(ctx, 'Used ' + ago(off.at) + '; ' + offerWhy(off), x + 90, y + 2, w - 90 - 236, 26, 2);
        }
        button(S, 'again:' + off.code, x + w - 220, y, 220, 56, (C.relay ? 'Join' : 'Start') + ' again', () => join(off.code), { primary: true, px: 23 });
        y += 70;
      }
      if (!near.length) { ctx.font = FONT(22); ctx.fillStyle = MUTED; y += wrapText(ctx, nearNone(), x, y, w, 29, 2) + 12; }
      for (const r of near) {
        if (r.title) rowName(ctx, x, y, w - 170, r.title, r.code, nearLine(r));
        else {
          ctx.font = FONT(30, 700); ctx.fillStyle = INK; ctx.fillText(r.code, x, y + 8);
          ctx.font = FONT(21); ctx.fillStyle = MUTED;
          ctx.fillText(fit(ctx, nearLine(r), w - 260), x + 90, y + 14);
        }
        button(S, 'near:' + r.code, x + w - 150, y, 150, 56, 'Join', () => join(r.code), { primary: true });
        y += 70;
      }
      if (C.relay) {
        label(near.length ? 'Other open rooms' : 'Open rooms');
        if (!rooms.length) { ctx.font = FONT(22); ctx.fillStyle = MUTED; y += wrapText(ctx, C.roomsErr || (C.rooms ? (near.length ? 'No other open rooms.' : 'No open rooms. Start one.') : 'Looking for rooms...'), x, y, w, 29, 2) + 12; }
      } else {
        ctx.font = FONT(22); ctx.fillStyle = MUTED;
        y += wrapText(ctx, peerOn() ? 'No relay known: a room you start runs peer to peer, and others join it with its link or code. Best started on a laptop page, which stays awake.' :
          'No relay known and peer to peer is off, so nobody else can join: a room still places the stories in your room, on this headset, and keeps them.', x, y, w, 29, 3) + 14;
      }
      for (const r of rooms) {
        if (r.title) rowName(ctx, x, y, w - 170, r.title, r.code, peopleIn(r));
        else {
          ctx.font = FONT(30, 700); ctx.fillStyle = INK; ctx.fillText(r.code, x, y + 8);
          ctx.font = FONT(21); ctx.fillStyle = MUTED;
          ctx.fillText(fit(ctx, peopleIn(r), w - 260), x + 90, y + 14);
        }
        button(S, 'join:' + r.code, x + w - 150, y, 150, 56, 'Join', () => join(r.code), { primary: true });
        y += 70;
      }
      // rooms kept on this headset: opened here (and taken to the relay when it answers)
      if (kept.length) label('Kept on this headset');
      for (const r of kept) {
        if (r.name) rowName(ctx, x, y, w - 170, r.name, r.code, r.stations + (r.stations === 1 ? ' station' : ' stations'));
        else {
          ctx.font = FONT(30, 700); ctx.fillStyle = INK; ctx.fillText(r.code, x, y + 8);
          ctx.font = FONT(21); ctx.fillStyle = MUTED;
          ctx.fillText(fit(ctx, r.stations + (r.stations === 1 ? ' station' : ' stations'), w - 260), x + 90, y + 14);
        }
        button(S, 'open:' + r.code, x + w - 150, y, 150, 56, 'Open', () => join(r.code, true));
        y += 70;
      }
      // (and a room by its code: a keypad, as headsets cannot type)
      const b3 = C.relay ? (w - 32) / 3 : bw;
      button(S, 'start', x, y + 6, b3, 64, C.relay || peerOn() ? 'Start a room' : 'Start a room here', () => create(), { primary: true, px: C.relay ? 22 : 25 });
      button(S, 'codepage', x + b3 + 16, y + 6, b3, 64, 'Join with a code', () => { PNL.page = 'code'; PNL.code = ''; }, { px: C.relay ? 22 : 25 });
      if (C.relay) button(S, 'refresh', x + 2 * (b3 + 16), y + 6, b3, 64, 'Refresh', () => listRooms(), { px: 22 });
      y += 92; line();
    } else if (PNL.page === 'add') {
      label('Add a station here: which story?');
      // (the stories, then the studio and its relay's scenes, at most SCN_ROWS of them here: all on a page)
      const all = addable(), sc = all.filter(m => m.scene), ad = all.filter(m => !m.scene || sc.indexOf(m) < SCN_ROWS);
      ad.forEach((m, i) => {
        const bx = x + (i % 2) * (bw + 16), by = y + Math.floor(i / 2) * 72;
        button(S, 'add:' + addVal(m), bx, by, bw, 60, addName(m), () => { addOne(addVal(m)); PNL.page = 'main'; }, { color: m.col, px: m.scene ? 22 : 25 });
      });
      y += Math.ceil(ad.length / 2) * 72 + 8;
      if (sc.length > SCN_ROWS) { ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, `And ${sc.length - SCN_ROWS} more scenes: add them from a page's Shared dialog`, w), x, y); y += 36; }
      button(S, 'add:cancel', x, y, 200, 58, 'Cancel', () => { PNL.page = 'main'; });
      y += 82; line();
    } else {
      if (askHere()) { y = questionRows(S, x, y, w); line(); }
      // the room setup guide (the steps, the check) and how this headset lines up, in a line beside it
      if (guideOn()) {
        const L = lineUp();
        button(S, 'guide', x, y, bw, 60, 'Room setup', () => guideOpen(PNL.gs, 'hand'), { px: 24 });
        ctx.font = FONT(21, 700); ctx.fillStyle = luCol(L); wrapText(ctx, L.text || 'Lining up with the room...', x + bw + 16, y + 2, bw, 28, 2);
        y += 76;
      }
      label('Stations');
      const mine = C.stById.get(C.mine), arm = mine && armed(mine.id);
      ctx.font = FONT(24); ctx.fillStyle = INK;
      ctx.fillText(fit(ctx, mine ? 'Yours: ' + stTitle(mine) : C.st.length ? ({ ask: 'Point at a circle and press to go in', walk: 'Walk into a circle to see its story', mixed: 'Walk in, or point at a circle and press' })[circlesMode()] : 'None yet: Arrange all puts every story in front of you', w), x, y); y += 40;
      const lk = circlesLocked();
      button(S, 'move', x, y, bw, 60, 'Move here', mine && !lk ? () => move(mine.id) : null);
      button(S, 'addpage', x + bw + 16, y, bw, 60, 'Add here', lk ? null : () => { PNL.page = 'add'; scenesFetch(); });
      y += 72;
      button(S, 'arrange', x, y, bw, 60, 'Arrange all', lk ? null : () => arrange());
      button(S, 'remove', x + bw + 16, y, bw, 60, arm ? 'Remove for everyone?' : 'Remove', mine && !lk ? () => removeAsk(mine.id) : null, { px: arm ? 21 : 24, color: arm ? '#ffb43b' : undefined, on: arm });
      y += 72;
      // the two locks side by side: the circles (for the whole room) and this story's scene and panels (at a station: for
      // everyone at its circle; never locked with the circles); then every ring at any distance, yours too (this headset's
      // own), and whether the room shows on this network (not locked with the circles)
      const A = liveSt(), L = A && runs(A) ? sesSt() : null, sl = !!L && stLocked(L), ns = nearShown() && !C.local, ra = ringsAll(), rl = roomLock(), rh = !!L && !!roomLockAt(L);
      button(S, 'lock', x, y, bw, 56, lk ? 'Circles locked: unlock' : 'Lock circles', () => setLock(!lk), { px: 22, on: lk });
      // (the room's story lock holding here: this story's own is greyed, its value kept for when the room's goes off)
      button(S, 'stlock', x + bw + 16, y, bw, 56, rh ? 'Room lock holds' : sl ? 'Story locked: unlock' : 'Lock this story', L && !rh ? () => setStLock(L.id, !sl) : null, { px: 22, on: sl && !rh });
      y += 72;
      // the room's story lock (RL): every circle's scene and panel, the panels only or the scenes only, for everyone here
      // (the studio's circles keep their own); its own row of four, lit as it holds
      ctx.font = FONT(21); ctx.fillStyle = MUTED;
      ctx.fillText(fit(ctx, 'Lock every story, for the whole room:', w), x, y - 4); y += 30;
      const qw = (w - 48) / 4;
      [['off', 'Unlocked', ''], ['all', 'Everything', 'all'], ['panels', 'Panels only', 'panels'], ['scenes', 'Scenes only', 'scenes']].forEach(([id, t, m], i) =>
        button(S, 'storylock:' + id, x + i * (qw + 16), y, qw, 56, t, () => setRoomLock(m), { px: 21, on: rl === m, tog: null }));
      y += 72;
      // back to the lobby from wherever this headset is (v142): its story ends here, every circle shows again. Not at the
      // room's arc, which everyone in the room is at without walking in (arcStep would take it straight back)
      const arcNow = arcSt();
      button(S, 'tolobby', x, y, bw, 56, 'Back to the lobby', HOST.session && !CAM.on && C.live && !(arcNow && arcNow.id === C.live) ? () => { sfx('enter'); toLobby(''); } : null, { px: 22 });
      // the desktop preview camera's place from this controller (v153): the next trigger press, its tip looking along its ray
      // (pcamPlace; pressed again while placing: stop). Beside Back to the lobby, so the menu grows no taller
      button(S, 'pcam', x + bw + 16, y, bw, 56, PCP.on ? 'Placing: pull the trigger' : 'Place the preview camera', HOST.session && !CAM.on && !C.local && R.aligned ? () => pcamPlace(!PCP.on) : null, { px: 21, on: PCP.on });
      y += 72;
      // at an All stories circle: its switch (Own stories, or With the room's circles: the room's circle of the story
      // picked here shares its moment; never refused by either lock) and back to its cards, for everyone at the circle
      if (A && A.kind === ALL) {
        button(S, 'allsync', x, y, bw, 56, A.sync ? 'With the room\'s circles' : 'Own stories', () => setAllSync(A.id, !A.sync), { px: 21, on: !!A.sync });
        button(S, 'allback', x + bw + 16, y, bw, 56, 'Back to all stories', runs(A) ? () => allPickAt(A.id, ALL) : null, { px: 21 });
        y += 72;
      }
      button(S, 'rings', x, y, bw, 56, ra ? 'Show all rings: on' : 'Show all rings: off', () => setRingsAll(!ra), { px: 21, on: ra });
      button(S, 'near', x + bw + 16, y, bw, 56, ns ? 'On this network: shown' : 'On this network: hidden', C.local ? null : () => setNear(!nearShown()), { px: 21, on: ns });
      y += 72;
      // the room's circles walked into, or asked first (for everyone here; never refused by either lock)
      const af = askFirst();
      button(S, 'askfirst', x, y, bw, 56, af ? 'Circles: ask first' : 'Circles: walk in', () => setAsk(!af), { px: 21, on: af });
      ctx.font = FONT(21); ctx.fillStyle = MUTED;
      wrapText(ctx, af ? 'For everyone here: press a card or icon to go in; no rings' : 'For everyone here: walk into a circle to go in', x + bw + 16, y + 2, bw, 27, 2);
      y += 72;
      // the room's menus (v214): limited for visitors, or full for everyone (a headset showing the limited one has no row)
      const mf = roomMenusFull();
      button(S, 'menus', x, y, bw, 56, mf ? 'Menus: full' : 'Menus: limited', () => setMenusFull(!mf), { px: 21, on: mf });
      ctx.font = FONT(21); ctx.fillStyle = MUTED;
      wrapText(ctx, mf ? 'Every headset here has every tab' : 'Headsets here get a short menu; both sticks held 2 s: full', x + bw + 16, y + 2, bw, 27, 2);
      y += 72;
      // the room's default for subtitles (v215): every headset goes to it; each can change its own after
      const sd = subsDefault();
      button(S, 'subsdef', x, y, bw, 56, sd ? 'Subtitles at the start: on' : 'Subtitles at the start: off', () => setSubsDefault(!sd), { px: 19, on: sd });
      ctx.font = FONT(21); ctx.fillStyle = MUTED;
      wrapText(ctx, 'For everyone here; each headset can change its own', x + bw + 16, y + 2, bw, 27, 2);
      y += 72;
      // the circle you are at, on its own (v172): the other way than the room's, then the room's again
      const AQ = A && A.kind !== LOBBY_ST ? A : null;
      button(S, 'stask', x, y, bw, 56, AQ ? 'This circle: ' + askSay(AQ) : 'This circle: none', AQ ? () => setStAsk(AQ.id, askNext(AQ)) : null, { px: 21, on: !!(AQ && AQ.ask) });
      ctx.font = FONT(21); ctx.fillStyle = MUTED;
      wrapText(ctx, AQ ? 'For everyone here, this circle only; it beats the switch above' : 'Go into a circle to set it on its own', x + bw + 16, y + 2, bw, 27, 2);
      y += 72;
      // Narration for everyone (v124; the owner: "a global setting where i can turn it off or on for every headset in the
      // room at once"): each press sets every headset and page here to it, whatever each headset chose for itself (which
      // it may change again on its own, until the lobby); lit: the room's narration as written
      const LV = look(), rv = LV && LV.vset ? LV.voice !== false : null;
      // (its two buttons in one half, what they do beside them as in the rows above: no line of its own, v371's room lock took one,
      // so the people below keep their rows)
      const vb = (bw - 16) / 2;
      button(S, 'voiceall:on', x, y, vb, 56, 'On for all', () => setVoiceAll(true), { px: 22, on: rv === true, tog: false });   // (it sounds as turning on, lit or not)
      button(S, 'voiceall:off', x + vb + 16, y, vb, 56, 'Off for all', () => setVoiceAll(false), { px: 22, on: rv === false, tog: true });
      ctx.font = FONT(21); ctx.fillStyle = MUTED;
      wrapText(ctx, 'Narration for everyone; each headset can change its own', x + bw + 16, y + 2, bw, 27, 2);
      y += 72; line();
      // Talk (v178): this headset's own, never the room's. Not in a room on this headset (nobody to talk to, and this tab
      // is at its tallest there); only when it fits above You (the people list takes what is left)
      if (!C.local && S.h - y - YOU - 26 >= 150) {
        const s = talkState(), b = talkBtns(s);
        button(S, 'talk', x, y, bw, 56, 'Talk: ' + (s.on ? 'on' : 'off'), b.talk ? () => setTalk(!s.on, 'menu') : null, { px: 21, on: s.on });
        button(S, 'talkmic', x + bw + 16, y, bw, 56, 'Mic: ' + (s.mic ? 'on' : 'muted'), b.mic ? () => setTalkMic(!s.mic, 'menu') : null, { px: 21, on: s.on && s.mic });
        y += 64;
        ctx.font = FONT(21); ctx.fillStyle = MUTED;
        y += wrapText(ctx, talkLine(s), x + 4, y, w - 8, 28, 2) + 10;
        line();
      }
      if (C.local) {   // nobody else: what a relay would add, and that the room is kept here
        ctx.font = FONT(22); ctx.fillStyle = MUTED;
        y += wrapText(ctx, C.peerFail ? 'Kept on this headset. Once a relay or the peer-to-peer server answers, the room goes there and others can join.' :
          'Kept on this headset. Once a relay answers, the room moves there and others can join.', x, y, w, 30, 2) + 14;
        line();
      } else if (S.h - y - YOU - 26 - 36 >= 38) {   // (as many people as fit above You; none when nothing fits: the title counts them)
        label('People');
        // as many as fit above "You"; the rest as a count (y is below the label now: its 36 counted once, in the test above)
        const fitN = Math.max(1, Math.min(PEOPLE_ROWS, Math.floor((S.h - y - YOU - 26) / 38))), shown = C.members.length > fitN ? fitN - 1 : fitN;
        for (const m of C.members.slice(0, Math.max(0, shown))) {
          const P = m.id === C.id ? { st: C.mine } : C.pres.get(m.id), s = P && C.stById.get(P.st);
          ctx.fillStyle = m.color || INK; rr(ctx, x, y + 4, 22, 22, 6); ctx.fill();
          ctx.font = FONT(24, m.id === C.id ? 700 : 400); ctx.fillStyle = INK;
          ctx.fillText(fit(ctx, (m.name || 'Someone') + (m.id === C.id ? ' (you)' : ''), 250), x + 36, y);
          ctx.font = FONT(21); ctx.fillStyle = MUTED;
          const bv = m.id === C.id ? BROWSER : (P && P.bv) || '';   // (Quest Browser's version: the same on every headset, or no shared space)
          const cam = m.id === C.id ? CAM.on : m.kind === 'cam' || !!(P && P.cam);   // (a phone in camera mode: a camera, never a headset here or elsewhere)
          const op = m.id === C.id ? OUT.on : !!(m.out || (P && P.out));   // (the output page: MIDI and OSC, a laptop or the room's PC)
          ctx.fillText(fit(ctx, (cam ? ((m.id === C.id ? CAM.pc : !!(P && P.pc)) ? 'preview camera' : 'camera (filming)') : op ? 'output page' : { ar: 'headset', vr: 'headset (VR)', desktop: 'screen' }[m.kind] || '') + (bv ? ' ' + bv : '') + (m.kind !== 'desktop' && !cam ? (m.here ? ', here' : ', elsewhere') : '') + (m.host ? ', host' : '') + (s ? ' · ' + stTitle(s) : ''), w - 300), x + 300, y + 2);
          y += 38;
        }
        if (C.members.length > shown) { ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.fillText(`and ${C.members.length - shown} more`, x + 36, y + 2); y += 38; }
        y += 8; line();
      }
    }
    // you: your name and colour (headsets cannot type: Another name picks one)
    label('You');
    ctx.font = FONT(26, 700); ctx.fillStyle = C.color; ctx.fillText(fit(ctx, C.name, 260), x, y + 14);
    button(S, 'name', x + 280, y, 220, 56, 'Another name', () => setMe({ name: freeName(new Set(C.members.map(x => x.name)), C.name) || any(NAMES.filter(s => s !== C.name)) }), { px: 22 });
    if (C.code) button(S, 'leave', x + w - 140, y, 140, 56, 'Leave', () => leave(false, true), { px: 22 });
    y += 70;
    COLORS.forEach((c, i) => {
      const bx = x + i * 78;
      const paint = () => { rr(ctx, bx, y, 62, 46, 10); ctx.fillStyle = c; ctx.fill(); if (c === C.color || S.hover === 'col:' + i) { ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } };
      paint();
      S.regions.push({ id: 'col:' + i, x: bx, y, w: 62, h: 46, fn: () => setMe({ color: c }), paint });
    });
    y += 46 + 28;
    finish(y);
  }
  // the refresh rate's row on the Debug tab: the next rate the session lists after the one asked for (round again), and
  // what the session says (v136)
  const hzNext = H => H.list[(H.list.indexOf(H.asked) + 1) % H.list.length];
  function hzLine(H) {
    if (H.api === null) return 'Asked for as each session starts';
    if (!H.api) return 'This browser cannot set it (no frame-rate API)' + (H.got ? ': it runs at ' + H.got + ' Hz' : '');
    if (!H.list || !H.list.length) return 'The browser lists no rates' + (H.got ? ': it runs at ' + H.got + ' Hz' : '');
    return 'Now ' + (H.got ? H.got + ' Hz' : 'not said') + ' · offers ' + H.list.join(', ') + (H.err ? ' · refused: ' + H.err : '');
  }
  // (what those rows show, for panelSig: they change rarely, so they redraw the whole tab)
  const layerSig = () => { const H = HOST.xr.hzState ? HOST.xr.hzState() : null, Q = aqNow(); return J([H, HOST.xr.fov && [HOST.xr.fov(), HOST.xr.fovNow(), HOST.xr.scale(), HOST.xr.scaleNow()], Q && [Q.level, Q.vs, Q.auto, Q.fov, Q.rate]]); };
  // (Sharp text's row on the Settings tab, v177: what its line says; a write's time in whole ms, so the tab is not drawn
  // again, and the menu's layer written again, every time it is measured)
  const sharpSig = () => { const sh = HOST.xr.sharpState ? HOST.xr.sharpState() : null; return sh ? J([sh.v, sh.can, sh.live, sh.next, sh.shown, Math.round(sh.ms), sh.err, sh.dropped]) : ''; };
  // Sharp text's button and the line beside it (v174): what this session has, else what the next one will
  const SHARP_SAY = { off: 'off', layer: 'layer', text: 'for text', front: 'in front' };
  function sharpLine(sh) {
    if (!sh.can) return 'No WebXR layers in this browser';
    if (!sh.live && sh.dropped && sh.v !== 'off') return 'Dropped: ' + sh.dropped + '. Press to try again';
    if (!sh.live) return sh.v === 'off' ? 'Off: the story panel drawn as ever' : sh.err ? 'Not this session: ' + sh.err : 'From the next session';
    if (sh.v === 'off') return 'As ever: press again to compare';
    if (sh.next) return (sh.v === 'front' ? 'In front' : 'Behind') + ': from the next session';
    return (sh.shown ? sh.shown + (sh.shown === 1 ? ' layer' : ' layers') + ' shown' : 'No panel shown') + (sh.ms ? ' · a write ' + (sh.ms < 1 ? 'under 1' : Math.round(sh.ms)) + ' ms' : '') + (sh.err ? ' · ' + sh.err : '');
  }
  // the shell's automatic quality (HOST.xr.aq(), v137: the step it is at), or null from an older shell
  const aqNow = () => { try { return HOST.xr.aq ? HOST.xr.aq() : null; } catch (e) { return null; } };
  const aqLine = Q => (!Q ? 'Not in this version of the shell' : !Q.auto ? 'The story\'s foveation, the full picture' : 'Level ' + Q.level + ' of 5: foveation ' + Q.fov + ', view ' + Math.round((Q.vs || 1) * 100) + ' %' + (Q.why ? ' · ' + Q.why : ''));
  // The Debug tab's read-outs (debugLines) drawn on their own as they change (v136): stripStep, each frame while the menu
  // shows the tab, compares them with what was drawn at most every STRIP.ms, and a line that changed is drawn again on a
  // small canvas of its own (its row of the menu: the menu's background, then the line), put on the menu's canvas in its
  // place (so the menu as shared with your circle, menuShot, shows it) and sent to the menu's texture alone
  // (sheetPatch: texSubImage2D of that row, then its mipmaps), not the whole menu; another number of lines draws the tab
  // again. A texture not on the GPU yet, or with the whole menu still to go there, takes it as it goes
  const STRIP = { lh: 30, ms: 200, at: 0, cv: null, rows: 0 };
  function stripText(ctx, l, x, y, w) { ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.fillText(fit(ctx, l, w), x, y); }
  function stripStep(t) {
    const P = PNL.strip, S = OV.panel;
    if (!P || S.sig === '' || t - STRIP.at < STRIP.ms) return;
    STRIP.at = t;
    const L = debugLines();
    if (L.length !== P.lines.length) { S.sig = ''; return; }   // (drawn again whole next frame)
    for (let k = 0; k < L.length; k++) if (L[k] !== P.lines[k]) { P.lines[k] = L[k]; stripRow(P, k); }
  }
  function stripRow(P, k) {
    const S = OV.panel, rw = Math.ceil(P.w), rh = P.lh, rx = Math.floor(P.x), ry = P.y + k * P.lh;
    if (ry + rh > S.h) return;
    const cv = STRIP.cv = STRIP.cv || document.createElement('canvas');
    if (cv.width !== rw || cv.height !== rh) { cv.width = rw; cv.height = rh; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, rw, rh);
    c.fillStyle = 'rgba(8,15,28,0.95)'; c.fillRect(0, 0, rw, rh);   // (the menu's background, as finish lays it under what it shows)
    stripText(c, P.lines[k], rx - P.x, 0, P.w);
    const ctx = S.ctx;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(rx, ry, rw, rh); ctx.drawImage(cv, rx, ry); ctx.restore();
    sheetPatch(S, cv, rx, ry);
    STRIP.rows++;
  }
  // the menu's canvas to the GPU (v137): the first time whole, then, with the texture there and up to date, only the rows
  // it shows (0 to H, and any rows a taller drawing before it left there), as a patch: the whole 720 x 1920 canvas was
  // 5.3 MB for every change. A texture not there yet takes the whole canvas as three.js sends it
  const PCV = { cv: null };
  function sheetCopy(S, x, y, w, h) {
    const cv = PCV.cv = PCV.cv || document.createElement('canvas');
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.drawImage(S.cv, x, y, w, h, 0, 0, w, h);
    return cv;
  }
  function sheetMip(S) {
    const R = HOST.renderer, T = S.tex;
    try {
      if (!T.generateMipmaps || T.minFilter === THREE.NearestFilter || T.minFilter === THREE.LinearFilter) return;
      const gl = R.getContext(), pr = R.properties.get(T), wt = pr && pr.__webglTexture;
      if (!wt) return;
      R.state.bindTexture(gl.TEXTURE_2D, wt); gl.generateMipmap(gl.TEXTURE_2D);
    } catch (e) { T.needsUpdate = true; }
  }
  function panelSend(S, H) {
    const rows = Math.min(S.h, Math.max(H, S.gpuH || 0));
    S.gpuH = H;
    if (S.sent && sheetPatch(S, sheetCopy(S, 0, 0, S.w, rows), 0, 0)) return;
    S.tex.needsUpdate = true; S.sent = true; S.full = (S.full || 0) + 1;
  }
  // the light of what is pointed at changed and nothing else: the old and the new button drawn again where they stand
  // (the menu's background, then the button), 3 px round each, and sent as patches of those rectangles, one mipmap pass
  function panelHover(S) {
    const a = S.hdrawn, b = S.hover;
    if (a === b) return;
    S.hdrawn = b;
    const rs = [];
    for (const id of [a, b]) { const r = id && S.regions.find(r => r.id === id); if (r && r.paint && !rs.includes(r)) rs.push(r); }
    if (!rs.length) return;
    const ctx = S.ctx, P = 3;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    for (const r of rs) {
      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(r.x - P, r.y - P, r.w + 2 * P, r.h + 2 * P);
      ctx.fillStyle = 'rgba(8,15,28,0.95)'; ctx.fillRect(r.x - P, r.y - P, r.w + 2 * P, r.h + 2 * P);
      r.paint();
    }
    ctx.restore();
    S.hv = (S.hv || 0) + 1;
    let ok = true;
    for (const r of rs) {
      const x = Math.max(0, Math.floor(r.x - P)), y = Math.max(0, Math.floor(r.y - P)), w = Math.min(S.w - x, Math.ceil(r.w + 2 * P)), h = Math.min(S.h - y, Math.ceil(r.h + 2 * P));
      if (!sheetPatch(S, sheetCopy(S, x, y, w, h), x, y, true)) { ok = false; break; }
    }
    if (ok) sheetMip(S); else S.tex.needsUpdate = true;
  }
  // the pixel store a part of texture t is sent with by hand, as three.js sent t whole (the engine's panelPatch,
  // tools/engine/e6_panels.js, the same lines: r187 sets them through renderer.state, which keeps a record of them, and no
  // colour-space conversion for our pictures; r128 keeps no record and sets the conversion to none at each upload of
  // its own, which a part sent after finds: the three raw calls there)
  function unpack(r, t) {
    const gl = r.getContext(), S = r.state;
    if (!(S && S.pixelStorei)) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, t.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, t.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); return; }
    const cm = THREE.ColorManagement, own = !t.colorSpace || cm.getPrimaries(t.colorSpace) === cm.getPrimaries(cm.workingColorSpace);
    S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, t.flipY); S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, t.premultiplyAlpha); S.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, own ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
  }
  function sheetPatch(S, cv, x, y, noMip) {
    const R = HOST.renderer, T = S.tex;
    try {
      const gl = R.getContext(), pr = R.properties.get(T), wt = pr && pr.__webglTexture;
      if (!wt || pr.__version !== T.version) return false;   // (its upload to come carries the canvas as it is now)
      if (!R.capabilities.isWebGL2) { T.needsUpdate = true; return false; }
      R.state.bindTexture(gl.TEXTURE_2D, wt);
      unpack(R, T);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, x, T.flipY ? S.h - y - cv.height : y, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      if (!noMip && T.generateMipmaps && T.minFilter !== THREE.NearestFilter && T.minFilter !== THREE.LinearFilter) gl.generateMipmap(gl.TEXTURE_2D);
      S.patched = (S.patched || 0) + 1;
      return true;
    } catch (e) { T.needsUpdate = true; return false; }
  }
  // the GPU's texture limits (v150; the owner, 16 November 2026, before compressed textures: "add the debug lines so i can
  // check"): the largest texture side WebGL allows here and the compressed texture formats it offers (on a Quest, ASTC is
  // what a KTX2 texture would become; without any, every texture stays raw pixels, 4 bytes each) on a line of their own,
  // and the GPU's own name (with ANGLE's graphics API under it) on the Browser line. Read once per WebGL context, from the
  // list of extensions without turning any on but the two read here, and logged once (so a headset's log on the relay
  // carries it, ASTC's profiles too). HOST.collab.gpuInfo() for tests
  const GPUI = { gl: null, info: null };
  const GPU_FORMATS = [['WEBGL_compressed_texture_astc', 'ASTC'], ['WEBGL_compressed_texture_etc', 'ETC2'], ['WEBGL_compressed_texture_etc1', 'ETC1'],
    ['EXT_texture_compression_bptc', 'BC7'], ['WEBGL_compressed_texture_s3tc', 'S3TC'], ['EXT_texture_compression_rgtc', 'RGTC'], ['WEBGL_compressed_texture_pvrtc', 'PVRTC']];
  function gpuInfo() {
    const R = HOST.renderer, gl = R && R.getContext ? R.getContext() : null;
    if (!gl) return { lines: ['Textures: no renderer yet'] };
    if (GPUI.gl === gl && GPUI.info) return GPUI.info;
    const I = { max: 0, gl2: typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext, formats: [], astc: [], name: '' };
    try {
      I.max = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0;
      const ex = gl.getSupportedExtensions() || [];
      I.formats = GPU_FORMATS.filter(f => ex.includes(f[0])).map(f => f[1]);
      const a = ex.includes('WEBGL_compressed_texture_astc') && gl.getExtension('WEBGL_compressed_texture_astc');
      I.astc = a && a.getSupportedProfiles ? a.getSupportedProfiles() : [];
      const di = ex.includes('WEBGL_debug_renderer_info') && gl.getExtension('WEBGL_debug_renderer_info');
      I.name = String((di && gl.getParameter(di.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || '');
    } catch (e) { I.err = String(e && e.message || e); }
    // (one line, so the tab stays well under the canvas: the GPU's name goes on the Browser line, ANGLE's wrapper and
    // (TM) taken off it: "Qualcomm, Adreno 740, OpenGL ES 3.2")
    I.lines = ['Textures: at most ' + (I.max ? I.max.toLocaleString('en-GB') + ' px' : 'unknown') + (I.gl2 ? '' : ' (WebGL 1)') + ' · ' +
      (I.formats.length ? 'compressed: ' + I.formats.join(', ') : 'no compressed formats')];
    I.short = I.name.replace(/^ANGLE \((.*)\)$/, '$1').replace(/\s*\(TM\)/g, '').replace(/\s+/g, ' ').trim();
    GPUI.gl = gl; GPUI.info = I;
    log('gpu', { max: I.max, gl2: I.gl2, formats: I.formats, astc: I.astc, name: I.name, err: I.err });
    return I;
  }
  // the Debug tab's read-outs
  function debugLines() {
    const sh = HOST.shell || {}, via = C.local ? 'this headset only' : C.via === 'peer' ? 'peer to peer' : C.relay ? 'relay ' + String(C.relay).replace(/^\w+:\/\//, '').replace(/\/.*$/, '') : 'no relay known';
    const ua = (/(Chrome|Firefox|Safari)\/\d+/.exec(navigator.userAgent) || [''])[0];
    return [
      'App: release ' + (sh.n || '?') + ' · rooms ' + FORMAT,
      'Room: ' + (C.code ? C.code + ' · ' + via + ' · ' + connLine() + (C.rtt > 0 ? ' · ' + Math.round(C.rtt) + ' ms' : '') : 'none · ' + via),
      'Browser: ' + (BROWSER ? 'Quest Browser ' + BROWSER : ua || 'unknown') + (gpuInfo().short ? ' · ' + gpuInfo().short : ''),
      'Frame rate: ' + (FPS.v ? FPS.v + (FPS.v === 1 ? ' frame' : ' frames') + ' a second' : 'measuring...') + (hzTarget() ? ' · the headset at ' + hzTarget() + ' Hz' : ''),
    ].concat(gpuInfo().lines, HOST.occlusion && HOST.occlusion.line ? ['Real world: ' + HOST.occlusion.line()] : [], HOST.extras ? HOST.extras.lines() : [],
      // (the bench's start waiting for its file, index.html's HOST.benchWait: the developer tools as folders, row 10, step 6)
      HOST.benchWait && HOST.benchWait() ? [HOST.benchWait()] : []);
  }
  // Sound check in the menu, as the stories have it on their Stories screen (which a shared room never shows): a beep
  // through each engine, the engine choice and what the sound system is doing (HOST.audio.report(), redrawn twice a
  // second while it shows)
  function soundPage(S, x, y, w) {
    const ctx = S.ctx, A = HOST.audio, bw = (w - 16) / 2, cw = (w - 32) / 3;
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText('Sound check', x, y); y += 42;
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    y += wrapText(ctx, 'No narration? Turn it on: Narration, on the Settings tab. Then press both beeps: if you hear only one, choose that way to play.', x, y, w, 28, 2) + 12;
    button(S, 'snd:beepW', x, y, bw, 60, 'Beep: Web Audio', () => A.beep('webaudio'), { px: 22 });
    button(S, 'snd:beepM', x + bw + 16, y, bw, 60, 'Beep: audio element', () => A.beep('media'), { px: 22 });
    y += 76;
    [['auto', 'Automatic'], ['webaudio', 'Web Audio'], ['media', 'Audio element']].forEach(([k, l], i) =>
      button(S, 'snd:' + k, x + i * (cw + 16), y, cw, 56, l, () => A.setEngine(k), { on: A.pref === k, px: 22 }));
    y += 74;
    // the sound effects, all of them in turn (only when they are on: Sound effects in the menu)
    if (HOST.sfx) {
      button(S, 'snd:sfxtry', x, y, bw, 56, 'Try the sound effects', HOST.sfx.on() ? () => HOST.sfx.demo() : null, { px: 22 });
      ctx.font = FONT(21); ctx.fillStyle = MUTED; wrapText(ctx, HOST.sfx.on() ? 'Every sound, one after another' : 'Turn Sound effects on in the menu first', x + bw + 16, y + 2, bw, 27, 2);
      y += 72;
    }
    ctx.font = FONT(19); ctx.fillStyle = MUTED;
    for (const l of A.report()) { if (y > S.h - 160) break; y += wrapText(ctx, l, x, y, w, 25, 3) + 6; }
    y += 12;
    button(S, 'snd:back', x, y, bw, 58, 'Back', () => { PNL.page = 'main'; }, { px: 23 });
    button(S, 'snd:reset', x + bw + 16, y, bw, 58, 'Reset the sound', () => A.reset(), { px: 23 });
    return y + 58 + 28;
  }
  // What is new (developer mode: HOST.dev's whatsnew.json and whatsnew/) in place of the rest of the Debug tab: the release,
  // its date, Older and Newer (v144: the earlier releases, which line of how many), and three lists (New, Please test,
  // Untested) at 22 px in a view of a fixed height that scrolls (Up and More, or the stick pushed up or down while the ray is
  // on the menu: newsStick; the place kept per release while the page is open), then Got it (only on the newest: not again
  // for this release on this headset) and Later (this session; Back when opened by hand). A file that could not be fetched
  // is said in one line
  const NEWSV = { h: 860, px: 22, lh: 29 };   // (the view's height, the type and its line height)
  function newsPage(S, x, y, w) {
    const ctx = S.ctx, D = HOST.dev, d = D && D.data(), bw = (w - 16) / 2, flow = NEWS.fl === 1, v = d ? D.short(d.version) : '';
    const P = D && D.position ? D.position() : { i: 1, n: 1 }, newest = !D || !D.isNewest || D.isNewest();
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, d ? 'What is new in ' + v : 'What is new', d && d.date ? w - 220 : w), x, y);
    if (d && d.date) { ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.textAlign = 'right'; ctx.fillText(fit(ctx, d.date, 210), x + w, y + 6); ctx.textAlign = 'left'; }
    y += 50;
    if (P.n > 1 && D.newest()) {   // (the history: Older and Newer, greyed at the ends, and which release of how many)
      button(S, 'news:older', x, y, 150, 54, 'Older', D.canOlder() ? () => { D.older(); OV.panel.sig = ''; } : null, { px: 24 });
      button(S, 'news:newer', x + 162, y, 150, 54, 'Newer', D.canNewer() ? () => { D.newer(); OV.panel.sig = ''; } : null, { px: 24 });
      ctx.font = FONT(22); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, `${v || D.short(P.version)} · ${P.i} of ${P.n}`, w - 336), x + 336, y + 14);
      y += 70;
    }
    NEWS.max = 0;
    if (!d) {
      const busy = !D || D.busy();
      ctx.font = FONT(23); ctx.fillStyle = busy ? MUTED : AMBER;
      y += wrapText(ctx, busy ? 'Fetching what is new...' : 'Could not fetch what is new (' + (newest ? 'whatsnew.json' : 'whatsnew/' + P.version + '.json') + '): ' + (D.err() || 'not yet asked') + '.', x, y, w, 30, 3) + 20;
    } else {
      // the lists at a fixed size in a view of a fixed height: what does not fit is scrolled to (the place kept per release)
      const SECT = [['new', 'New', CYAN], ['test', 'Please test', AMBER], ['untested', 'Untested', MUTED]].filter(z => d[z[0]].length), { px, lh } = NEWSV;
      ctx.font = FONT(px);
      const lines = s => { let n = 0, cur = ''; for (const wd of String(s).split(/\s+/).filter(Boolean)) { const t = cur ? cur + ' ' + wd : wd; if (cur && ctx.measureText(t).width > w - 26) { n++; cur = wd; } else cur = t; } return n + (cur ? 1 : 0); };
      let H = 0;
      for (const [k] of SECT) { H += 36 + 14; for (const s of d[k]) H += lines(s) * lh + 8; }
      if (NEWS.scV !== d.version) { NEWS.scV = d.version; NEWS.sc = 0; }
      const max = Math.max(0, H - NEWSV.h), vh = Math.min(NEWSV.h, H + 4);
      NEWS.max = max; NEWS.sc = Math.max(0, Math.min(max, NEWS.sc || 0));
      const top = y;
      ctx.save(); ctx.beginPath(); ctx.rect(x - 4, top, w + 8, vh); ctx.clip();
      let yy = top - Math.round(NEWS.sc);
      for (const [k, title, col] of SECT) {
        ctx.font = FONT(22, 700); ctx.fillStyle = col; ctx.fillText(title.toUpperCase(), x, yy); yy += 36;
        for (const t of d[k]) {
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 8, yy + lh / 2 - 1, 5, 0, 2 * Math.PI); ctx.fill();
          ctx.font = FONT(px); ctx.fillStyle = INK; yy += wrapText(ctx, t, x + 26, yy, w - 26, lh, 0) + 8;
        }
        yy += 14;
      }
      ctx.restore();
      if (max > 0) {   // (a thin bar at the right edge: where in the lists)
        const th = Math.max(40, vh * vh / H), ty = top + (vh - th) * (NEWS.sc / max);
        rr(ctx, x + w - 6, top, 6, vh, 3); ctx.fillStyle = 'rgba(149,166,189,0.15)'; ctx.fill();
        rr(ctx, x + w - 6, ty, 6, th, 3); ctx.fillStyle = 'rgba(149,166,189,0.65)'; ctx.fill();
      }
      y = top + vh + 12;
      if (max > 0) {
        const step = Math.round(NEWSV.h * 0.7);
        button(S, 'news:up', x, y, bw, 54, 'Up', NEWS.sc > 0 ? () => newsScroll(-step) : null, { px: 24 });
        button(S, 'news:more', x + bw + 16, y, bw, 54, 'More', NEWS.sc < max ? () => newsScroll(step) : null, { px: 24 });
        y += 70;
      }
    }
    // (Got it only for the newest release, and one it can name: while the file is fetched, or could not be, or an earlier
    // release is shown, Later or Back alone)
    // (v202, the owner: Later (or Back) the default, on the left; Got it the quieter one on the right, greyed)
    button(S, 'news:later', x, y, bw, 62, flow ? 'Later' : 'Back', () => devClose(false), { primary: true, px: 25 });
    if (d && newest) button(S, 'news:got', x + bw + 16, y, bw, 62, 'Got it', () => devClose(true), { px: 25, color: MUTED });
    y += 78;
    ctx.font = FONT(20); ctx.fillStyle = MUTED;
    y += wrapText(ctx, (flow ? 'Later: next session. ' : '') + (d && newest ? `Got it: not shown again for ${v} on this headset. ` : d ? 'An earlier release: Got it is only for the newest. ' : '') + 'Developer mode: Settings.', x, y, w, 27, 3) + 8;
    return y + 18;
  }
  // the lists scrolled by px (Up and More, the stick): the menu drawn again
  function newsScroll(px) {
    const old = NEWS.sc || 0;
    NEWS.sc = Math.max(0, Math.min(NEWS.max || 0, old + px));
    if (Math.round(NEWS.sc) !== Math.round(old) && OV.panel) OV.panel.sig = '';
  }
  // the stick pushed up or down while a controller's ray is on the menu scrolls the lists (a dead zone of 0.2, faster the
  // further pushed: 80 px a second to about 780 at the edge); pushed down the lists go on. The studio's stickScroll is the
  // model (tools/studio/engine/e8_xr.js)
  function newsStick(list, t) {
    const dt = Math.min(0.1, Math.max(0, (t - (NEWS.stT || t)) / 1000)); NEWS.stT = t;
    // (the notebook's Notes page scrolls the same way: notesScroll)
    const scroll = devShown() ? (NEWS.max > 0 ? newsScroll : null) : notesShown() && NB.max > 0 ? notesScroll : null;
    if (!scroll) return;
    for (let i = 0; i < list.length; i++) {
      const src = list[i], gp = src && !src.hand && src.gamepad;
      if (!gp || !gp.axes || gp.axes.length < 4) continue;
      const h = hovOf(i), y = gp.axes[3];
      if (!h || h.target.kind !== 'panel' || !(Math.abs(y) > 0.2)) continue;
      const m = (Math.abs(y) - 0.2) / 0.8;
      scroll(Math.sign(y) * (80 + 700 * m * m) * dt);
      PNL.used = t;
    }
  }

