//#extend -drawFootX
// the panel's title in the language on show (drawMain draws xrTitle() where the story states one)
function xrTitle() { return T('name'); }
// explore mode's footer, the engine's (tools/engine/e6_panels.js) in the language on show; German's longer Drehen moves the rest a little to the right
function drawFootX(ctx, P) {
  const d = LANG === 'de' ? 16 : 0;
  setFont(ctx, vfont(22)); ctx.fillStyle = VC.muted; ctx.fillText(T('bar.turn'), 28, 58);
  vButton(ctx, P, 'turn:on', 100 + d, 40, 90, 56, T('bar.on'), () => setTurn('on'), { on: X.turn === 'on', px: 22 });
  vButton(ctx, P, 'turn:off', 198 + d, 40, 90, 56, T('bar.off'), () => setTurn('off'), { on: X.turn === 'off', px: 22 });
  ctx.fillText('Zoom', 330 + d, 58);
  vButton(ctx, P, 'z-', 404 + d, 40, 56, 56, '−', () => xrZoom(1.3), { px: 28 });
  vButton(ctx, P, 'z+', 466 + d, 40, 56, 56, '+', () => xrZoom(1 / 1.3), { px: 28 });
  vButton(ctx, P, 'home', 560 + d, 40, 230, 56, T('bar.whole'), () => (typeof xrWhole === 'function' ? xrWhole() : flyTo(view(X.scene, 'default'))), { px: 22 });
}
