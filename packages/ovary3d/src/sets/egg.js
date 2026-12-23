SETS.egg = function (K) {
  const { THREE } = K, set = K.newSet('egg'), n = MODELS.meta('egg').n; const ball = EGGK.ball(set), U = ball.material.uniforms; set.group.add(ball);
  const cells = EGGK.cells(set, n, { uniforms: { uLit: U.uLit, uLitC: U.uLitC, uFront: U.uFront } }); cells.at.iP.set(MODELS.arr('egg', 'pos')); cells.at.iQ.set(MODELS.arr('egg', 'ax')); cells.at.iS.set(MODELS.arr('egg', 's')); cells.at.iC.set(MODELS.arr('egg', 'col')); set.group.add(cells);
  let threads; FX.of(set).fog(3.6, .16);
  { const tn = MODELS.arr('egg', 'tn'), tp = MODELS.arr('egg', 'tp'), tw = MODELS.arr('egg', 'tw'), C = []; for (let i = 0, o = 0; i < tn.length; i++) { const pts = []; for (let k = 0; k < tn[i]; k++, o += 3) pts.push([tp[o], tp[o + 1], tp[o + 2]]); C.push({ pts, w: tw[2 * i], light: tw[2 * i + 1], col: '#e8cfae' }); }
    threads = FX.threads(set, C, { light: .085, minPx: .6, maxPx: 2.5, order: 54, fhead: '', body: 'c *= smoothstep(0.0, 0.22, vX.y) * smoothstep(1.0, 0.70, vX.y);' }); set.group.add(threads); }
  const air = FX.glow(set, 3, { light: 1, fall: 3.2, order: 20 }); air.at.iPos.set([-.25, .3, -1.1, 2.3, -.75, .9, -1.6, 1.7, .5, -.6, -1.2, 2.4]); air.at.iCol.set([84, 78, 148, 44, 196, 140, 104, 20, 96, 52, 60, 22]); air.sent(); set.group.add(air);
  return Object.assign(set, { mood: { top: '#0b0d1c', low: '#150c0d', pool: '#1b1a36', size: .9, up: .2 }, params: { egg_cloud: 1, egg_near: 0, egg_far: 0 }, update(S) { cells.visible = threads.visible = S.egg_cloud > .003; }, anchors: {}, labels: [], cam: { default: [0, 5, 4.7, 0, 0, 0] }, controls: [], explore: () => ({}), api: () => ({}) }); };
SETS.egg.prep = ms => EGGK.prep() && MODELS.prep('egg', ms);
