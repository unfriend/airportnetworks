//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
// the title arc magenta in a headset, as the hand-written story drew it (the shared VC has the shortest paths' violet)
const XR_ARC_COL = 'magenta';
//#use sigMain
// the story's own part of the main panel's signature (sigMain): the path's flights as they are counted, the share of
// pairs still connected as airports close
const sigMainS = () => (curCh && curCh.key === 'paths' ? $('#flights').textContent : curCh && curCh.key === 'robustness' ? $('#robPct').textContent + $('#robPct').className : '');
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.sel, X.path ? X.path.join(',') : '', X.pathErr || '', X.color, X.pillars, X.iso, X.closeMode,
    X.closeK, [...X.manual].join(','), X.hubsBy, XR.kbd.open, XR.kbd.q, XR.pf, XR.pt, XR.pick, X.curve ? 1 : 0].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title (the story's name as its page shows it)
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).brand || 'Network theory';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): none in this story
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use XR_STORIES XR_LAND xrLandingSetup xrLandingCards xrLandingClose drawLandHead drawLandCard drawStoriesPane
// under the story: what the trigger and the grip do (the globe, in the hand-written story's words)
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : XR.free ? 'Trigger (or pinch): use buttons. Grip: hold the globe or this panel to move and turn it; both grips on the globe resize it.' : 'Trigger (or pinch): use buttons. Grip: move the globe or this panel; both grips on the globe resize it.');
//#use drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js; the keyboard
// in the place of the Airport and Paths panes while it is open
function drawTabPane(ctx, P, x, y, W, bottom) {
  y += 4;
  if (XR.kbd.open && (X.tab === 'airport' || X.tab === 'path')) return drawKeyboard(ctx, P, x, y, W);
  if (X.tab === 'airport') drawAirportPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'path') drawPathPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'hubs') drawHubsPane(ctx, P, x, y, W);
  else if (X.tab === 'communities') drawCommPane(ctx, P, x, y, W);
  else if (X.tab === 'closures') drawClosePane(ctx, P, x, y, W, bottom);
}
//#use searchField
// buttons that wrap like the HTML chips, labelled by label(item); { h: rows' height, shown }
function chipFlow(ctx, P, items, x, y, W, maxY, label, fn, idp) {
  let cx = x, cy = y, shown = 0;
  ctx.font = vfont(23);
  for (const it of items) {
    const t = label(it), w = ctx.measureText(t).width + 26;
    if (cx + w > x + W) { cx = x; cy += 50; }
    if (cy + 42 > maxY) break;
    vButton(ctx, P, idp + it, cx, cy, w, 42, t, () => fn(it), { px: 23, r: 6 });
    cx += w + 8; shown++;
  }
  return { h: cy - y + 42, shown };
}
function drawAirportPane(ctx, P, x, y, W, bottom) {
  searchField(ctx, P, x, y, W, 'Search an airport or city');
  y += 92;
  const i = X.sel, { code, name, city, country, deg, btw, comm } = NET;
  if (i < 0) {
    y += textBlock(ctx, 'Point at any airport on the globe and pull the trigger (or pinch) to see its routes, rank and reach. Drag the globe to turn it, push the thumbstick to spin and zoom, hold the grip to move it (both grips: resize it).', x, y, W, 28, 41, VC.muted) + 22;
    chipFlow(ctx, P, ['AMS', 'ATL', 'ANC', 'DXB', 'SYD', 'USH'], x, y, W, bottom, c => `${c} ${NET.city[A(c)]}`, c => selectAirport(A(c)), 'quick:');
    return;
  }
  const info = airportInfo(i), closed = removed[i];
  y += textBlock(ctx, `${code[i]} ${name[i]}`, x, y, W, 38, 46, VC.ink, 700, 2) + 4;
  y += textBlock(ctx, `${city[i]}, ${country[i]}`, x, y, W, 25, 34, VC.muted, 400, 1) + 18;
  const row = (label, value, small, sw) => {
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(label, x, y + 3);
    let vx = x + 190;
    if (sw) { swatch(ctx, vx, y + 5, 22, sw); vx += 34; }
    const hv = textBlock(ctx, value, vx, y, W - (vx - x), 27, 36, VC.ink, 400, 2);
    const hs = small ? textBlock(ctx, small, x + 190, y + hv, W - 190, 21, 29, VC.muted, 400, 2) : 0;
    y += hv + hs + 14;
  };
  row('Routes', `${deg[i]}`, `degree, rank ${fmt(NET.degRank[i])} of ${fmt(NET.N)}`);
  row('Betweenness', `${(btw[i] * 100).toFixed(2)}%`, `of shortest paths between other airports pass through, rank ${fmt(NET.btwRank[i])}`);
  row('Community', COMM_NAMES[comm[i]], '', commColor(comm[i]));
  if (closed) row('Reach', 'Closed', '');
  else if (info.n > 1) row('Reach', `${(info.sum / (info.n - 1)).toFixed(2)} flights on average to ${fmt(info.n - 1)} airports`, `farthest: ${info.farD} flights, to ${code[info.far]} ${city[info.far]}`);
  else row('Reach', 'No connections', '');
  y += 4;
  vButton(ctx, P, 'apath', x, y, 330, 60, 'Find a path from here', () => {
    xrClearPath();
    XR.pf = i; XR.pt = -1; XR.pick = 'to';
    $('#pf').value = code[i]; $('#pt').value = '';
    showTab('path');
  });
  vButton(ctx, P, 'aclose', x + 342, y, 330, 60, closed && X.manual.has(i) ? 'Reopen this airport' : 'Close this airport', () => {
    if (X.manual.has(i)) X.manual.delete(i); else X.manual.add(i);
    updateClosures(); renderAirport(i);
  });
  y += 84;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted;
  ctx.fillText(`Direct flights to ${deg[i]} airports, biggest first`, x, y);
  y += 38;
  const r = chipFlow(ctx, P, info.nb, x, y, W, bottom - 34, j => code[j], j => selectAirport(j), 'nb:');
  if (r.shown < info.nb.length) { ctx.font = vfont(21); ctx.fillStyle = VC.muted; ctx.fillText(`and ${info.nb.length - r.shown} more`, x, y + r.h + 8); }
}
function drawPathPane(ctx, P, x, y, W, bottom) {
  const { code, city } = NET;
  y += textBlock(ctx, 'Shortest paths', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Fewest flights between any two airports. Closed airports are avoided.', x, y, W, 24, 34, VC.muted) + 18;
  const bw = (W - 16) / 2;
  [['from', 'From', XR.pf], ['to', 'To', XR.pt]].forEach(([k, lab, i], j) => {
    const bx = x + j * (bw + 16), on = XR.pick === k;
    vButton(ctx, P, 'end:' + k, bx, y, bw, 98, '', () => { XR.pick = k; }, { on });
    ctx.font = vfont(21); ctx.fillStyle = on ? VC.cyan : VC.muted; ctx.fillText(on ? lab + ' (pick on the globe)' : lab, bx + 16, y + 14);
    ctx.font = vfont(28, 700); ctx.fillStyle = i >= 0 ? VC.ink : VC.faint;
    ctx.fillText(fitText(ctx, i >= 0 ? `${code[i]}  ${city[i]}` : '—', bw - 32), bx + 16, y + 50);
  });
  y += 116;
  const btns = [['psearch', 'Search', () => { XR.kbd.open = true; XR.kbd.q = ''; }, 130],
    ['pre1', 'Ushuaia to Tiksi', () => xrPathPreset(A('USH'), A('IKS')), 236],
    ['pre2', 'Most remote pair', () => xrPathPreset(A('YZG'), A('YPO')), 250],
    ['prand', 'Random pair', () => xrPathPreset(Math.floor(Math.random() * NET.N), Math.floor(Math.random() * NET.N)), 196]];
  let bx = x;
  for (const [id, lab, fn, w] of btns) { vButton(ctx, P, id, bx, y, w, 58, lab, fn, { px: 23 }); bx += w + 10; }
  y += 84;
  if (X.pathErr) { textBlock(ctx, X.pathErr, x, y, W, 26, 38, VC.muted); return; }
  if (!X.path) { textBlock(ctx, 'Point at two airports on the globe, or try one of the examples.', x, y, W, 26, 38, VC.muted); return; }
  const p = X.path, L = p.length - 1;
  const direct = km(p[0], p[L]), flown = p.slice(0, -1).reduce((s, a, k) => s + km(a, p[k + 1]), 0);
  ctx.font = vfont(64, 700); ctx.fillStyle = VC.violet;
  ctx.fillText(`${L} ${L === 1 ? 'flight' : 'flights'}`, x, y);
  y += 82;
  y += textBlock(ctx, `${city[p[0]]} and ${city[p[L]]} are ${fmt(direct)} km apart; this routing flies ${fmt(flown)} km. ${X.count > 1 ? `It is one of ${fmt(X.count)} equally short routes.` : 'It is the only route this short.'}`, x, y, W, 23, 33, VC.muted) + 14;
  for (let k = 0; k < L; k++) {
    if (y + 50 > bottom - (k < L - 1 ? 40 : 0)) {
      ctx.font = vfont(21); ctx.fillStyle = VC.muted;
      ctx.fillText(`and ${L - k} more ${L - k === 1 ? 'flight' : 'flights'}`, x + 44, y + 10);
      break;
    }
    ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 2);
    ctx.font = vfont(24, 700); ctx.fillStyle = VC.violet; ctx.fillText(String(k + 1), x, y + 12);
    ctx.fillStyle = VC.ink; ctx.fillText(`${code[p[k]]} to ${code[p[k + 1]]}`, x + 44, y + 12);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted;
    ctx.fillText(fitText(ctx, `${city[p[k]]} to ${city[p[k + 1]]}`, W - 420), x + 250, y + 15);
    ctx.textAlign = 'right'; ctx.fillText(`${fmt(km(p[k], p[k + 1]))} km`, x + W, y + 15); ctx.textAlign = 'left';
    y += 52;
  }
}
function drawHubsPane(ctx, P, x, y, W) {
  const by = X.hubsBy, ord = by === 'deg' ? NET.degOrd : NET.btwOrd, { code, city, deg, btw } = NET;
  const top = NET.degOrd.slice(0, 32).reduce((s, i) => s + deg[i], 0) / (2 * NET.E);
  y += textBlock(ctx, 'Hubs', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, `The 32 biggest airports (1% of all) hold ${Math.round(top * 100)}% of all route ends.`, x, y, W, 24, 34, VC.muted) + 16;
  const setBy = b => { X.hubsBy = b; setView('pillars', b); setView('color', b); renderHubs(); };
  vButton(ctx, P, 'by:deg', x, y, 220, 56, 'Most routes', () => setBy('deg'), { on: by === 'deg', px: 23 });
  vButton(ctx, P, 'by:btw', x + 230, y, 290, 56, 'Highest betweenness', () => setBy('btw'), { on: by === 'btw', px: 23 });
  y += 74;
  ord.slice(0, 12).forEach((i, k) => {
    const id = 'hub:' + i, hov = P.hover === id || X.sel === i;
    if (hov) { rr(ctx, x - 8, y, W + 16, 52, 8); ctx.fillStyle = X.sel === i ? VC.on : VC.chip; ctx.fill(); }
    ctx.font = vfont(21); ctx.fillStyle = VC.faint; ctx.textAlign = 'right'; ctx.fillText(String(k + 1), x + 34, y + 15); ctx.textAlign = 'left';
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(code[i], x + 54, y + 13);
    ctx.font = vfont(24); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, city[i], W - 330), x + 150, y + 14);
    ctx.fillStyle = VC.ink; ctx.textAlign = 'right';
    ctx.fillText(by === 'deg' ? String(deg[i]) : (btw[i] * 100).toFixed(2) + '%', x + W, y + 14); ctx.textAlign = 'left';
    P.regions.push({ id, x, y, w: W, h: 52, fn: () => { selectAirport(i); showTab('hubs'); } });
    y += 56;
  });
}
function drawCommPane(ctx, P, x, y, W) {
  if (!X.commStats) renderCommunities();
  const s = X.commStats;
  y += textBlock(ctx, 'Communities', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, `Louvain found ${STATS.nComm} communities (modularity ${STATS.q.toFixed(2)}). Select one to isolate it on the globe.`, x, y, W, 24, 34, VC.muted) + 14;
  COMM_NAMES.forEach((n, k) => {
    const id = 'comm:' + k, on = X.iso === k, hov = P.hover === id;
    if (on || hov) { rr(ctx, x - 8, y, W + 16, 72, 8); ctx.fillStyle = on ? VC.on : VC.chip; ctx.fill(); }
    swatch(ctx, x + 2, y + 13, 22, commColor(k));
    ctx.font = vfont(25); ctx.fillStyle = VC.ink;
    ctx.fillText(k === 9 ? STATS.nComm - 9 + ' smaller clusters' : n, x + 38, y + 9);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted; ctx.textAlign = 'right';
    ctx.fillText(`${fmt(s[k].n)} airports`, x + W, y + 12); ctx.textAlign = 'left';
    ctx.fillStyle = VC.faint;
    ctx.fillText(k === 9 ? 'Grouped together here' : `Hubs ${s[k].hubs.join(', ')}. ${Math.round(100 * s[k].inside / s[k].touch)}% of its routes stay inside.`, x + 38, y + 41);
    P.regions.push({ id, x, y, w: W, h: 72, fn: () => { X.iso = X.iso === k ? -1 : k; if (X.iso >= 0) sfxAct('grow', null, null, { dur: 1.5, pitch: 0.7 }); setView('color', 'comm'); renderCommunities(); } });
    y += 76;
  });
}
function drawClosePane(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, 'Closures', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Close airports and see how much of the network still hangs together.', x, y, W, 24, 34, VC.muted) + 16;
  const modes = [['btw', 'Most central first', 270], ['deg', 'Most routes first', 260], ['rnd', 'Random', 150]];
  let bx = x;
  for (const [m, lab, w] of modes) {
    vButton(ctx, P, 'cm:' + m, bx, y, w, 56, lab, () => {
      X.closeMode = m;
      document.querySelectorAll('#pane-closures [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
      updateClosures();
    }, { on: X.closeMode === m, px: 23 });
    bx += w + 10;
  }
  y += 76;
  ctx.font = vfont(24); ctx.fillStyle = VC.muted;
  ctx.fillText(`Airports closed: ${X.closeK}${X.manual.size ? ` plus ${X.manual.size} by hand` : ''}`, x, y);
  y += 40;
  // slider: drag along the track, or step with the buttons
  const sw = W - 2 * 92 - 2 * 76 - 40, sx = x + 92 + 76 + 20, frac = Math.min(300, X.closeK) / 300;
  vButton(ctx, P, 'k-10', x, y, 84, 56, '−10', () => xrSetK(X.closeK - 10), { px: 22 });
  vButton(ctx, P, 'k-1', x + 92, y, 68, 56, '−1', () => xrSetK(X.closeK - 1), { px: 22 });
  vButton(ctx, P, 'k+1', sx + sw + 20, y, 68, 56, '+1', () => xrSetK(X.closeK + 1), { px: 22 });
  vButton(ctx, P, 'k+10', sx + sw + 96, y, 84, 56, '+10', () => xrSetK(X.closeK + 10), { px: 22 });
  rr(ctx, sx, y + 25, sw, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.3)'; ctx.fill();
  rr(ctx, sx, y + 25, sw * frac, 6, 3); ctx.fillStyle = VC.red; ctx.fill();
  ctx.beginPath(); ctx.arc(sx + sw * frac, y + 28, P.hover === 'kslider' ? 17 : 14, 0, 7); ctx.fillStyle = VC.red; ctx.fill();
  P.regions.push({ id: 'kslider', x: sx - 16, y, w: sw + 32, h: 56, drag: px => xrSetK((px - sx) / sw * 300) });
  y += 78;
  const r = closureInfo();
  ctx.font = vfont(68, 700); ctx.fillStyle = r.pairs > 0.9 ? VC.green : r.pairs > 0.7 ? VC.amber : VC.red;
  ctx.fillText((r.pairs * 100).toFixed(1) + '%', x, y);
  y += 78;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('of airport pairs can still reach each other', x, y);
  y += 44;
  ctx.fillText('Largest group', x, y); ctx.fillText('Routes lost', x + W / 2, y);
  ctx.font = vfont(27); ctx.fillStyle = VC.ink;
  ctx.fillText(`${(r.lcc * 100).toFixed(1)}% of airports`, x, y + 32); ctx.fillText(`${fmt(r.lost)} of ${fmt(NET.E)}`, x + W / 2, y + 32);
  y += 84;
  if (X.curve) {
    const cd = X.curve, ch = 150, X0 = x, sy = v => y + ch - v * 140, sxk = k => X0 + k / 300 * W;
    ctx.strokeStyle = VC.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X0, sy(0.5)); ctx.lineTo(X0 + W, sy(0.5)); ctx.stroke();
    for (const [arr, col] of [[cd.rnd, VC.green], [cd.deg, VC.amber], [cd.tgt, VC.red]]) {
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath();
      cd.ks.forEach((k, j) => (j ? ctx.lineTo(sxk(k), sy(arr[j])) : ctx.moveTo(sxk(k), sy(arr[j]))));
      ctx.stroke();
    }
    ctx.setLineDash([6, 6]); ctx.strokeStyle = VC.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sxk(Math.min(300, X.closeK)), y); ctx.lineTo(sxk(Math.min(300, X.closeK)), y + ch); ctx.stroke();
    ctx.setLineDash([]);
    y += ch + 10;
    ctx.font = vfont(20);
    let lx = x;
    for (const [lab, col] of [['Most central first', VC.red], ['most routes first', VC.amber], ['random', VC.green]]) {
      ctx.fillStyle = col; ctx.fillText(lab, lx, y); lx += ctx.measureText(lab).width + 22;
    }
    y += 40;
  }
  vButton(ctx, P, 'reopen', x, y, 300, 56, 'Reopen all airports', () => { X.closeK = 0; X.manual.clear(); $('#kslider').value = 0; updateClosures(); }, { px: 23 });
  if (X.manual.size) chipFlow(ctx, P, [...X.manual], x + 316, y + 6, W - 316, bottom, j => NET.code[j] + ' ✕', j => { X.manual.delete(j); updateClosures(); }, 'man:');
}
// on-panel keyboard for searching airports
//#use KROWS
function drawKeyboard(ctx, P, x, y, W) {
  const kb = XR.kbd, forPath = X.tab === 'path';
  ctx.font = vfont(22); ctx.fillStyle = VC.muted;
  ctx.fillText(forPath ? `Search the ${XR.pick === 'from' ? 'From' : 'To'} airport` : 'Search an airport by code or city', x, y);
  y += 36;
  rr(ctx, x, y, W, 70, 10); ctx.fillStyle = 'rgba(149,166,189,0.10)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = VC.cyan; ctx.stroke();
  ctx.font = vfont(32); ctx.fillStyle = kb.q ? VC.ink : VC.faint;
  const shown = kb.q || 'Type with the keys below';
  ctx.fillText(shown, x + 20, y + 18);
  if (kb.q) { const w = ctx.measureText(kb.q).width; ctx.fillStyle = VC.cyan; ctx.fillRect(x + 24 + w, y + 16, 3, 38); }
  y += 88;
  const route = /\s(to|-|>)\s/i.test(kb.q.trim()), sug = route ? [] : matches(kb.q, 5);
  if (route) textBlock(ctx, 'Press Find route for the shortest path between these two airports.', x, y, W, 25, 36, VC.muted);
  else if (kb.q && !sug.length) textBlock(ctx, `No airport matches “${kb.q}”.`, x, y, W, 25, 36, VC.muted);
  else if (!kb.q) textBlock(ctx, 'Tip: type two codes with TO between them, like AMS TO SYD, to find a route.', x, y, W, 24, 34, VC.faint);
  sug.forEach((i, k) => {
    const id = 'sug:' + i, yy = y + k * 60;
    vButton(ctx, P, id, x, yy, W, 54, '', () => xrPickSuggestion(i), { r: 8 });
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(NET.code[i], x + 16, yy + 14);
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, `${NET.city[i]}, ${NET.country[i]}`, W - 300), x + 106, yy + 15);
    ctx.fillStyle = VC.faint; ctx.textAlign = 'right'; ctx.fillText(`${NET.deg[i]} routes`, x + W - 16, yy + 15); ctx.textAlign = 'left';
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
  vButton(ctx, P, 'key:done', x + 614, by, 290, kh, route ? 'Find route' : sug.length ? 'Choose ' + NET.code[sug[0]] : 'Close', () => {
    if (route) {
      kb.open = false; runQuery(kb.q.trim()); kb.q = '';
      if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; XR.pick = 'to'; }
    } else if (sug.length) xrPickSuggestion(sug[0]); else kb.open = false;
  }, { px: 24, primary: route || !!sug.length });
}

// ----------------------------------------------------------- footer panel --
function sigFoot() {
  return APP.mode === 'story' ? 's' + APP.playing + (curCh ? curCh.key : '') + slideSig() + '\u0001' + Math.floor(APP.t)
    : 'x' + X.color + X.pillars + X.routes.toFixed(2);
}
//#use drawFoot
// explore mode's footer: colour, pillars, the routes' brightness and zoom (the bar below the page's panel)
function drawFootX(ctx, P) {
  const seg = (y, label, name, opts) => {
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(label, 28, y + 18);
    let x = 122;
    for (const [v, n, w] of opts) { vButton(ctx, P, name + ':' + v, x, y, w, 56, n, () => setView(name, v), { on: X[name] === v, px: 22 }); x += w + 8; }
    return x;
  };
  seg(22, 'Color', 'color', [['plain', 'Plain', 104], ['deg', 'Routes', 116], ['btw', 'Betweenness', 176], ['comm', 'Community', 164]]);
  let x = seg(96, 'Pillars', 'pillars', [['off', 'Off', 80], ['deg', 'Routes', 116], ['btw', 'Betweenness', 176]]) + 22;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Lines', x, 114); x += 64;
  const setRoutes = v => { X.routes = clamp(Math.round(v * 20) / 20, 0, 1.6); $('#rta').value = X.routes; };
  vButton(ctx, P, 'rt-', x, 96, 56, 56, '−', () => setRoutes(X.routes - 0.15), { px: 28 });
  vButton(ctx, P, 'rt+', x + 62, 96, 56, 56, '+', () => setRoutes(X.routes + 0.15), { px: 28 }); x += 140;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Zoom', x, 114); x += 66;
  vButton(ctx, P, 'z-', x, 96, 56, 56, '−', () => xrZoom(1.3), { px: 28 });
  vButton(ctx, P, 'z+', x + 62, 96, 56, 56, '+', () => xrZoom(1 / 1.3), { px: 28 });
}
