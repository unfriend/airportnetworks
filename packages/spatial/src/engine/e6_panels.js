//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
// (the title arc in teal, as the hand-written story drew it; the step counter's class teal and the path pane's steps in
// VC.teal, the shared colour list's since v264)
const XR_ARC_COL = 'teal';
//#use sigMain
// the story's own part of the main panel's signature (sigMain): the growth signal's steps as they are counted
const sigMainS = () => (curCh && curCh.key === 'signal' ? $('#steps').textContent : '');
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.sel, X.selCopy, X.path ? X.path.join(',') : '', X.pathErr || '', X.color, X.cell, X.iso, X.scen.join(''),
    scenNow().map(v => Math.round(v * 4)).join(''), X.bait, X.proxR, XR.kbd.open, XR.kbd.q, XR.pf, XR.pt, XR.pick].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title (the story's name as its page shows it)
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).brand || 'Spatial interactome';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): none in this story
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use XR_STORIES XR_LAND xrLandingSetup xrLandingCards xrLandingClose drawLandHead drawLandCard drawStoriesPane
// under the story: what the trigger and the grip do (the cell, in the hand-written story's words)
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : XR.free ? 'Trigger (or pinch): use buttons. Grip: hold the cell or this panel to move and turn it; both grips on the cell resize it.' : 'Trigger (or pinch): use buttons. Grip: move the cell or this panel; both grips on the cell resize it.');
//#use drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js; the keyboard
// in the place of the Protein and Paths panes while it is open
function drawTabPane(ctx, P, x, y, W, bottom) {
  y += 4;
  if (XR.kbd.open && (X.tab === 'protein' || X.tab === 'path')) return drawKeyboard(ctx, P, x, y, W);
  if (X.tab === 'protein') drawProteinPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'path') drawPathPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'places') drawPlacesPane(ctx, P, x, y, W);
  else if (X.tab === 'moves') drawMovesPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'prox') drawProxPane(ctx, P, x, y, W, bottom);
}
//#use searchField
// buttons that wrap like the HTML chips, labelled by label(item), a swatch by colorOf(item); { h: rows' height, shown }
function chipFlow(ctx, P, items, x, y, W, maxY, label, fn, idp, colorOf) {
  let cx = x, cy = y, shown = 0;
  ctx.font = vfont(23);
  for (const it of items) {
    const t = label(it), col = colorOf ? colorOf(it) : null, sw = col ? 22 : 0, w = ctx.measureText(t).width + 26 + sw;
    if (cx + w > x + W) { cx = x; cy += 50; }
    if (cy + 42 > maxY) break;
    vButton(ctx, P, idp + it, cx, cy, w, 42, '', () => fn(it), { r: 6 });
    if (col) swatch(ctx, cx + 12, cy + 14, 14, col);
    ctx.font = vfont(23); ctx.fillStyle = VC.ink; ctx.textBaseline = 'middle';
    ctx.fillText(t, cx + 13 + sw, cy + 22); ctx.textBaseline = 'top';
    cx += w + 8; shown++;
  }
  return { h: cy - y + 42, shown };
}
function drawProteinPane(ctx, P, x, y, W, bottom) {
  searchField(ctx, P, x, y, W, 'Search a protein');
  y += 92;
  const i = X.sel, { sym, name, role, pCopies, pDeg } = NET;
  if (i < 0) {
    y += textBlock(ctx, 'Point at any protein in the cell and pull the trigger (or pinch) to see where it works and whom it meets there. Drag the cell to turn it, push the thumbstick to spin and zoom, hold the grip to move it (both grips: resize it).', x, y, W, 28, 41, VC.muted) + 22;
    chipFlow(ctx, P, QUICK, x, y, W, bottom, c => `${c} ${NET.name[A(c)]}`, c => selectProtein(A(c)), 'quick:');
    return;
  }
  const info = proteinInfo(i);
  y += textBlock(ctx, `${sym[i]} ${name[i]}`, x, y, W, 38, 46, VC.ink, 700, 2) + 4;
  y += textBlock(ctx, role[i], x, y, W, 25, 34, VC.muted, 400, 1) + 18;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Found in', x, y + 3);
  pCopies[i].forEach((c, k) => {
    const yy = y + k * 40;
    swatch(ctx, x + 190, yy + 6, 22, placeCss(NET.cPlace[c]));
    ctx.font = vfont(27); ctx.fillStyle = isThere(c) ? VC.ink : VC.faint;
    ctx.fillText(placeName(NET.cPlace[c]) + (isThere(c) ? '' : ' (not now)'), x + 224, yy);
  });
  y += pCopies[i].length * 40 + 10;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Partners', x, y + 3);
  ctx.font = vfont(27); ctx.fillStyle = VC.ink; ctx.fillText(String(pDeg[i]), x + 190, y);
  y += 44;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Reach', x, y + 3);
  const r = info.reach;
  y += textBlock(ctx, r.n ? `${r.avg.toFixed(2)} steps on average to ${fmt(r.n)} proteins, farthest ${sym[r.far]}` : 'No connections right now', x + 190, y, W - 190, 25, 34, VC.ink, 400, 2) + 16;
  vButton(ctx, P, 'apath', x, y, 330, 60, 'Find a path from here', () => {
    xrClearPath();
    XR.pf = i; XR.pt = -1; XR.pick = 'to';
    $('#pf').value = sym[i]; $('#pt').value = '';
    showTab('path');
  });
  vButton(ctx, P, 'aprox', x + 342, y, 330, 60, 'Tag its neighbours', () => { setBait(X.selCopy >= 0 ? X.selCopy : pCopies[i][0]); showTab('prox'); });
  y += 80;
  for (const [pl, l] of info.groups) {
    if (y + 90 > bottom) break;
    swatch(ctx, x, y + 4, 18, placeCss(pl));
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(`${l.length} in the ${placeShort(pl)}`, x + 28, y);
    y += 34;
    const rr2 = chipFlow(ctx, P, l.map((o, k) => k), x, y, W, bottom, k => sym[l[k].p], k => selectProtein(l[k].p), 'nb:' + pl + ':',
      k => (l[k].across >= 0 ? placeCss(l[k].across) : null));
    y += rr2.h + 14;
  }
}
function drawPathPane(ctx, P, x, y, W, bottom) {
  const { sym } = NET;
  y += textBlock(ctx, 'Shortest paths', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Fewest steps between two proteins. A step is a binding, or a move from one place to another.', x, y, W, 24, 34, VC.muted) + 18;
  const bw = (W - 16) / 2;
  [['from', 'From', XR.pf], ['to', 'To', XR.pt]].forEach(([k, lab, i], j) => {
    const bx = x + j * (bw + 16), on = XR.pick === k;
    vButton(ctx, P, 'end:' + k, bx, y, bw, 98, '', () => { XR.pick = k; }, { on });
    ctx.font = vfont(21); ctx.fillStyle = on ? VC.cyan : VC.muted; ctx.fillText(on ? lab + ' (pick in the cell)' : lab, bx + 16, y + 14);
    ctx.font = vfont(28, 700); ctx.fillStyle = i >= 0 ? VC.ink : VC.faint;
    ctx.fillText(fitText(ctx, i >= 0 ? `${sym[i]}  ${NET.name[i]}` : '—', bw - 32), bx + 16, y + 50);
  });
  y += 116;
  const btns = [['psearch', 'Search', () => { XR.kbd.open = true; XR.kbd.q = ''; }, 130],
    ...PATH_PRESETS.map(([s, t, n], k) => ['pre' + k, n, () => xrPathPreset(A(s), A(t)), Math.max(150, 16 * n.length + 30)]),
    ['prand', 'Random', () => xrPathPreset(Math.floor(Math.random() * NET.P), Math.floor(Math.random() * NET.P)), 140]];
  let bx = x, by = y;
  for (const [id, lab, fn, w] of btns) {
    if (bx + w > x + W) { bx = x; by += 68; }
    vButton(ctx, P, id, bx, by, w, 58, lab, fn, { px: 23 }); bx += w + 10;
  }
  y = by + 84;
  if (X.pathErr) { textBlock(ctx, X.pathErr, x, y, W, 26, 38, VC.muted); return; }
  if (!X.path) { textBlock(ctx, 'Point at two proteins in the cell, or try one of the examples.', x, y, W, 26, 38, VC.muted); return; }
  const p = X.path, L = p.length - 1, steps = pathSteps(p), moves = steps.filter(s => s.move).length;
  ctx.font = vfont(64, 700); ctx.fillStyle = VC.teal;
  ctx.fillText(`${L} ${L === 1 ? 'step' : 'steps'}`, x, y);
  y += 82;
  y += textBlock(ctx, `${moves ? `${moves} of them ${moves === 1 ? 'a move' : 'moves'} between places. ` : ''}${X.count > 1 ? `One of ${fmt(X.count)} equally short paths.` : 'The only path this short.'}`, x, y, W, 23, 33, VC.muted) + 14;
  const strip = s => s.replace(/<[^>]+>/g, '');
  for (let k = 0; k < L; k++) {
    if (y + 50 > bottom - (k < L - 1 ? 40 : 0)) {
      ctx.font = vfont(21); ctx.fillStyle = VC.muted;
      ctx.fillText(`and ${L - k} more ${L - k === 1 ? 'step' : 'steps'}`, x + 44, y + 10);
      break;
    }
    const st = steps[k];
    ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 2);
    ctx.font = vfont(24, 700); ctx.fillStyle = st.move ? VC.amber : VC.teal; ctx.fillText(String(k + 1), x, y + 12);
    ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, strip(st.text), 380), x + 44, y + 12);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted;
    ctx.fillText(fitText(ctx, st.sub, W - 450), x + 440, y + 15);
    y += 52;
  }
}
function drawPlacesPane(ctx, P, x, y, W) {
  const s = placeCounts();
  y += textBlock(ctx, 'Places', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'The compartments of the model cell. Select one to isolate it.', x, y, W, 24, 34, VC.muted) + 12;
  PLACES.forEach((pl, k) => {
    const id = 'pl:' + k, on = X.iso === k, hov = P.hover === id;
    if (on || hov) { rr(ctx, x - 8, y, W + 16, 62, 8); ctx.fillStyle = on ? VC.on : VC.chip; ctx.fill(); }
    swatch(ctx, x + 2, y + 10, 22, placeCss(k));
    ctx.font = vfont(25); ctx.fillStyle = VC.ink; ctx.fillText(pl[1], x + 38, y + 6);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted; ctx.textAlign = 'right';
    ctx.fillText(`${fmt(s[k].n)} proteins`, x + W, y + 9); ctx.textAlign = 'left';
    ctx.fillStyle = VC.faint;
    ctx.fillText(`${s[k].inside} interactions inside, ${s[k].across} across its boundary`, x + 38, y + 35);
    P.regions.push({ id, x, y, w: W, h: 62, fn: () => { const li = document.querySelector(`#pane-places [data-k="${k}"]`); if (li) li.click(); } });
    y += 64;
  });
}
function drawMovesPane(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, 'Moves', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Proteins change place after a signal, and in disease. Start a move and watch the network rewire.', x, y, W, 24, 34, VC.muted) + 14;
  const open = MOVES.findIndex((m, k) => X.scen[k]);
  MOVES.forEach((m, k) => {
    const on = !!X.scen[k];
    ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 2);
    y += 12;
    ctx.font = vfont(27, 700); ctx.fillStyle = VC.ink; ctx.fillText(m.name, x, y);
    if (m.disease) { const w = ctx.measureText(m.name).width; ctx.font = vfont(18, 700); ctx.fillStyle = VC.red; ctx.fillText('DISEASE', x + w + 14, y + 7); }
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(m.title, x, y + 36);
    vButton(ctx, P, 'mv:' + k, x + W - 150, y + 2, 150, 56, on ? 'Undo' : m.disease ? 'Show' : 'Start', () => {
      setMove(k, !X.scen[k]);
      if (X.scen[k]) { const cs = [...m.travelers.flat(), ...m.fails.flat(), ...m.cueCopies]; const cen = cs.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen); flyTo(la, lo, 2.3); }
    }, { on, px: 23 });
    y += 72;
    if (on && k === open) {
      y += textBlock(ctx, m.text, x, y, W, 22, 31, VC.muted, 400, 5) + 6;
      for (const d of moveDelta(m)) {
        const t = `${NET.sym[d.p]}${d.lost.length ? ' loses ' + d.lost.map(q => NET.sym[q]).join(', ') : ''}${d.gained.length ? (d.lost.length ? ', gains ' : ' gains ') + d.gained.map(q => NET.sym[q]).join(', ') : ''}`;
        y += textBlock(ctx, t, x, y, W, 22, 31, VC.ink, 400, 2) + 4;
      }
      y += 8;
    }
  });
  if (y + 60 < bottom) vButton(ctx, P, 'mvreset', x, y + 6, 330, 56, 'Back to a resting cell', () => MOVES.forEach((_, k) => setMove(k, false)), { px: 23 });
}
function drawProxPane(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, 'Proximity labelling', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'An enzyme fused to a bait protein tags every protein nearby. Pick a bait in the cell or below.', x, y, W, 24, 34, VC.muted) + 14;
  const r = chipFlow(ctx, P, PROX_PRESETS, x, y, W, bottom, s => `${s} ${placeShort(NET.cPlace[CP(s)])}`, s => setBait(CP(s)), 'px:');
  y += r.h + 22;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Labelling radius', x, y);
  y += 36;
  const sw = W - 2 * 92, sx = x + 92, frac = (X.proxR - 0.03) / 0.13;
  const setR = v => { X.proxR = clamp(Math.round(v * 200) / 200, 0.03, 0.16); $('#pxr').value = X.proxR; renderProx(); };
  vButton(ctx, P, 'pr-', x, y, 76, 56, '−', () => setR(X.proxR - 0.01), { px: 28 });
  vButton(ctx, P, 'pr+', sx + sw + 16, y, 76, 56, '+', () => setR(X.proxR + 0.01), { px: 28 });
  rr(ctx, sx, y + 25, sw, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.3)'; ctx.fill();
  rr(ctx, sx, y + 25, sw * frac, 6, 3); ctx.fillStyle = VC.green; ctx.fill();
  ctx.beginPath(); ctx.arc(sx + sw * frac, y + 28, P.hover === 'pxslider' ? 17 : 14, 0, 7); ctx.fillStyle = VC.green; ctx.fill();
  P.regions.push({ id: 'pxslider', x: sx - 16, y, w: sw + 32, h: 56, drag: px => setR(0.03 + 0.13 * (px - sx) / sw) });
  y += 84;
  if (X.bait < 0) { textBlock(ctx, 'No bait yet.', x, y, W, 26, 38, VC.muted); return; }
  const t = proxTagged(), part = t.filter(o => o.partner).length, b = X.bait;
  ctx.font = vfont(68, 700); ctx.fillStyle = VC.green; ctx.fillText(String(t.length), x, y);
  y += 80;
  const how = !t.length ? 'Make the radius larger.' : part === t.length ? (part === 1 ? 'It binds the bait directly (teal).' : 'All of them bind it directly (teal).') : part ? `${part} of them bind it directly (teal); the others are neighbours.` : 'None of them binds it directly: they are neighbours.';
  y += textBlock(ctx, `proteins tagged around ${NET.sym[NET.cProt[b]]} in the ${placeShort(NET.cPlace[b])}. ${how}`, x, y, W, 23, 33, VC.muted) + 12;
  chipFlow(ctx, P, t.map(o => o.c), x, y, W, bottom, c => NET.sym[NET.cProt[c]], c => selectProtein(NET.cProt[c], false, c), 'pt:',
    c => (NET.partners[NET.cProt[b]].has(NET.cProt[c]) ? VC.teal : placeCss(NET.cPlace[c])));
}
// on-panel keyboard for searching proteins
//#use KROWS
function drawKeyboard(ctx, P, x, y, W) {
  const kb = XR.kbd, forPath = X.tab === 'path';
  ctx.font = vfont(22); ctx.fillStyle = VC.muted;
  ctx.fillText(forPath ? `Search the ${XR.pick === 'from' ? 'From' : 'To'} protein` : 'Search a protein by gene symbol or name', x, y);
  y += 36;
  rr(ctx, x, y, W, 70, 10); ctx.fillStyle = 'rgba(149,166,189,0.10)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = VC.cyan; ctx.stroke();
  ctx.font = vfont(32); ctx.fillStyle = kb.q ? VC.ink : VC.faint;
  const shown = kb.q || 'Type with the keys below';
  ctx.fillText(shown, x + 20, y + 18);
  if (kb.q) { const w = ctx.measureText(kb.q).width; ctx.fillStyle = VC.cyan; ctx.fillRect(x + 24 + w, y + 16, 3, 38); }
  y += 88;
  const route = /\s(to|-|>)\s/i.test(kb.q.trim()), sug = route ? [] : matches(kb.q, 5);
  if (route) textBlock(ctx, 'Press Find path for the shortest path between these two proteins.', x, y, W, 25, 36, VC.muted);
  else if (kb.q && !sug.length) textBlock(ctx, `No protein matches “${kb.q}”.`, x, y, W, 25, 36, VC.muted);
  else if (!kb.q) textBlock(ctx, 'Tip: type two symbols with TO between them, like EGF TO SRF, to find a path.', x, y, W, 24, 34, VC.faint);
  sug.forEach((i, k) => {
    const id = 'sug:' + i, yy = y + k * 60;
    vButton(ctx, P, id, x, yy, W, 54, '', () => xrPickSuggestion(i), { r: 8 });
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(NET.sym[i], x + 16, yy + 14);
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, `${NET.name[i]}, ${NET.role[i]}`, W - 360), x + 136, yy + 15);
    ctx.fillStyle = VC.faint; ctx.textAlign = 'right'; ctx.fillText(fitText(ctx, wherePlaces(i), 200), x + W - 16, yy + 15); ctx.textAlign = 'left';
  });
  const kw = 84, kh = 70, g = 9, ky0 = P.h - 34 - 4 * kh - 3 * g;
  KROWS.forEach((row, r) => {
    const rw = row.length * kw + (row.length - 1) * g, rx = x + (W - rw) / 2 - (r === 2 ? 50 : 0);
    [...row].forEach((ch, k) => vButton(ctx, P, 'key:' + ch, rx + k * (kw + g), ky0 + r * (kh + g), kw, kh, ch,
      () => { kb.q = (kb.q + ch).slice(0, 24); }, { px: 28 }));
    if (r === 2) vButton(ctx, P, 'key:back', rx + rw + g, ky0 + r * (kh + g), 2 * kw, kh, '⌫ Delete', () => { kb.q = kb.q.slice(0, -1); }, { px: 24 });
  });
  const by = ky0 + 3 * (kh + g);
  vButton(ctx, P, 'key:space', x + 40, by, 380, kh, 'Space', () => { if (kb.q && !kb.q.endsWith(' ')) kb.q += ' '; }, { px: 24 });
  vButton(ctx, P, 'key:clear', x + 432, by, 170, kh, 'Clear', () => { kb.q = ''; }, { px: 24 });
  vButton(ctx, P, 'key:done', x + 614, by, 290, kh, route ? 'Find path' : sug.length ? 'Choose ' + NET.sym[sug[0]] : 'Close', () => {
    if (route) {
      kb.open = false; runQuery(kb.q.trim()); kb.q = '';
      if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; XR.pick = 'to'; }
    } else if (sug.length) xrPickSuggestion(sug[0]); else kb.open = false;
  }, { px: 24, primary: route || !!sug.length });
}


// ----------------------------------------------------------- footer panel --
function sigFoot() {
  return APP.mode === 'story' ? 's' + APP.playing + (curCh ? curCh.key : '') + slideSig() + '\u0001' + Math.floor(APP.t)
    : 'x' + X.color + X.cell + X.routes.toFixed(2);
}
//#use drawFoot
// explore mode's footer: colour, organelles, the links' brightness and zoom (the bar below the page's panel)
function drawFootX(ctx, P) {
  const seg = (y, label, name, opts) => {
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(label, 28, y + 18);
    let x = 122;
    for (const [v, n, w] of opts) { vButton(ctx, P, name + ':' + v, x, y, w, 56, n, () => setView(name, v), { on: X[name] === v, px: 22 }); x += w + 8; }
    return x;
  };
  seg(22, 'Color', 'color', [['place', 'Place', 110], ['multi', 'Addresses', 150], ['deg', 'Partners', 124], ['plain', 'Plain', 100]]);
  let x = seg(96, 'Cell', 'cell', [['on', 'On', 80], ['faint', 'Faint', 100], ['off', 'Off', 80]]) + 22;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Lines', x, 114); x += 64;
  const setRoutes = v => { X.routes = clamp(Math.round(v * 20) / 20, 0, 1.6); $('#rta').value = X.routes; };
  vButton(ctx, P, 'rt-', x, 96, 56, 56, '−', () => setRoutes(X.routes - 0.15), { px: 28 });
  vButton(ctx, P, 'rt+', x + 62, 96, 56, 56, '+', () => setRoutes(X.routes + 0.15), { px: 28 }); x += 140;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Zoom', x, 114); x += 66;
  vButton(ctx, P, 'z-', x, 96, 56, 56, '−', () => xrZoom(1.3), { px: 28 });
  vButton(ctx, P, 'z+', x + 62, 96, 56, 56, '+', () => xrZoom(1 / 1.3), { px: 28 });
}
