// The thread (src/SPEC.md, "The thread"): drawn in the view's own units (the engine never scales its group), from
// ZOOM.now: the lit node of each stop on show; the line through the nodes of the waypoints around you (from the stop
// before into this one, and on to the next, pulled in to ZR where they are far); and the ladder, a small column of marks
// at the right of the view, one per stop by its size on a log scale (the stop you are at lit, a bead at the zoom now),
// turned to face you (ZOOM.az). One Points and one LineSegments. Its label is the scale read-out (the headset shows it
// in the scene; the page in the panel as well).
SETS.thread = function (K) {
  const { THREE } = K;
  const set = K.newSet('thread');
  const XL = 1.1, YT = 0.78, YB = -0.78, TK = 0.045;   // the ladder: its column's distance right of the focus, its top and foot, its ticks
  const LS = LADDER.filter(s => s.k !== 'trip');       // (the way back is drawn at the cell's size: one mark is enough)
  const zs = ROUTE_WAY.W.map(w => w.z), zmax = Math.max(...zs), zmin = Math.min(...zs);
  const yOf = z => YB + (YT - YB) * (z - zmin) / (zmax - zmin);
  const NT = 8, NP = NT + LS.length + 1, NS = (NT - 1) + 1 + LS.length;
  const pg = K.pointsGeo(NP), lg = K.linesGeo(NS);
  const PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
  const LP = lg.attributes.position.array, LC = lg.attributes.aCol.array, LA = lg.attributes.aA.array;
  const cT = K.rgb(ZCOL.thread), cN = K.rgb(ZCOL.node), cM = K.rgb('#95a6bd'), cH = K.rgb(ZCOL.measured);
  for (let i = 0; i < NP; i++) PC.set(i < NT ? cN : cM, 3 * i);
  PC.set(cH, 3 * (NP - 1));
  for (let i = 0; i < NS; i++) { const c = i < NT - 1 ? cT : cM; LC.set(c, 6 * i); LC.set(c, 6 * i + 3); }
  const pts = new THREE.Points(pg, K.points(set)), lns = new THREE.LineSegments(lg, K.lines(set));
  pts.frustumCulled = false; lns.frustumCulled = false;   // (written every frame, anywhere in the view)
  set.group.add(lns, pts);
  const here = [XL, 0, 0], right = [1, 0, 0];
  // a point on the ladder (height y, out along the view's right by x) into out at offset o
  const lad = (out, o, x, y) => { out[o] = right[0] * x; out[o + 1] = y; out[o + 2] = right[2] * x; };
  return Object.assign(set, {
    params: { thread_a: 1, thread_ladder: 1 },
    update(S) {
      const Z = ZOOM.now, ld = K.clamp(S.thread_ladder, 0, 1), az = ZOOM.az * Math.PI / 180;
      right[0] = Math.cos(az); right[2] = -Math.sin(az);
      // the nodes and the thread through them
      for (let m = 0; m < NT; m++) {
        PP[3 * m] = Z.tn[3 * m]; PP[3 * m + 1] = Z.tn[3 * m + 1]; PP[3 * m + 2] = Z.tn[3 * m + 2];
        const e = Z.tk[m] ? Z.by[Z.tk[m]] : null;
        PA[m] = Z.ta[m] * (e && e.on ? 0.35 + 0.65 * e.a : 0.25);
        PS[m] = 0.035 + 0.03 * (e && e.on ? e.a : 0);
      }
      for (let m = 0; m < NT - 1; m++) {
        for (let c = 0; c < 3; c++) { LP[6 * m + c] = Z.tn[3 * m + c]; LP[6 * m + 3 + c] = Z.tn[3 * m + 3 + c]; }
        const a = Math.min(Z.ta[m], Z.ta[m + 1]);
        LA[2 * m] = LA[2 * m + 1] = a > 0 ? 0.25 + 0.6 * a : 0;
      }
      // the ladder: its column, a tick and a mark for each stop, the bead at the zoom now
      let o = NT - 1;
      lad(LP, 6 * o, XL, yOf(zmax)); lad(LP, 6 * o + 3, XL, yOf(zmin)); LA[2 * o] = LA[2 * o + 1] = 0.35 * ld;
      LS.forEach((s, i) => {
        const y = yOf(s.L), on = s.k === Z.stop || (s.k === 'cell' && Z.stop === 'trip'), q = NT + i;
        o++; lad(LP, 6 * o, XL - TK, y); lad(LP, 6 * o + 3, XL + TK, y); LA[2 * o] = LA[2 * o + 1] = (on ? 0.9 : 0.35) * ld;
        lad(PP, 3 * q, XL, y); PA[q] = (on ? 1 : 0.4) * ld; PS[q] = on ? 0.045 : 0.025;
        PC.set(on ? cN : cM, 3 * q);
      });
      lad(PP, 3 * (NP - 1), XL, yOf(K.clamp(Z.z, zmin, zmax))); PA[NP - 1] = ld; PS[NP - 1] = 0.06;
      lad(here, 0, XL + 0.08, yOf(K.clamp(Z.z, zmin, zmax)));
      K.upload(pg.attributes.position, NP); K.upload(pg.attributes.aA, NP); K.upload(pg.attributes.aSize, NP); K.upload(pg.attributes.aCol, NP);
      K.upload(lg.attributes.position, 2 * NS); K.upload(lg.attributes.aA, 2 * NS);
    },
    anchors: { here: () => here, focus: [0, 0, 0] },
    // the scale read-out, in the scene (the headset's; the page has it in the panel too)
    labels: [{ text: () => { const r = zoomReadout(ZOOM.now.stop); return [r[1], ' · ' + r[2]]; }, at: 'here', cls: 'amb', alpha: S => K.clamp(S.thread_ladder, 0, 1) }],
    // neutral views about the focus, for hand-overs (a stop's own views hold only at its rest)
    cam: { default: [20, 12, 3.6, 0, 0, 0], close: [28, 10, 2.6, 0, 0, 0], far: [14, 16, 4.6, 0, 0, 0] },
  });
};
