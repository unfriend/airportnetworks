// The names on the things: at each stop one or two of what the words speak of are named in the picture itself, large (1.5 degrees in a headset, whatever the size of the place), each with a fine line to the thing it names.
// They come as one arrives and stay as long as one stands there. What is named and where is the way file's: tags: { <stop>: [[set, [x, y, z], word, side, dy], ...] } (src/ways/<organ>.js): the set of
// that way's wing it belongs to and the place in that set's own frame (its group's), or '' and the place in the picture as it stands at the stop (view units: for a way whose levels do not turn), or a set and a function of it
// that gives the place in the world, or null (what drifts); the word (tag.<word> in text.json; organ.<organ> as it is), on which side its name stands (-1 left, 1 right), how much higher and, if not .2, how far to that side (view units).
// A file of helpers, not a set: they hang in the set trip, in the picture's own units (view units), as the names beside a figure do: the lines and the words keep their size. Its param: tags_on (0 to 1).
//   TAGS.make(K, set)   once, in SETS.trip: its step, called with (S, dt) each frame
//   TAGS.want     '<organ>.<stop>' wanted now, or '' (engine/e4_explore.js); TAGS.lw its size;   TAGS.at  where they point now (the picture's units)
// Beside them one quiet mark without a word: where the hall is, as soon as it is too small to be seen and up to the whole Earth (a dot in a thin ring, as small as a name's own dot; not where the Earth hides it).
// (what lies far behind has its name nearer than itself, in the same line of sight, so that all names are as large to the eye; its dot stays on the thing)
const TAGS = { want: '', lw: 0, at: [] };
// (a word of its own, tag.<word>, or a name the story has already, organ.<organ>)
const TAGWORD = q => T(q[2].includes('.') ? q[2] : 'tag.' + q[2]);
TAGS.make = function (K, set) {
  const { THREE } = K, MOST = 4, U = NETKIT.uni(), say = NETKIT.names(set, 4, U, { cols: 2, order: 52, lines: 2 * MOST + 2, ground: true }), _v = new THREE.Vector3(), _p = new THREE.Vector3(), _m = new THREE.Matrix4(), WHITE = [1, 1, 1]; set.group.add(say); say.visible = false; say.material.uniforms.uA = { value: 1 }; U.uNet.value.set(1, 1, 1, 0);
  let key = '', L = [], on = 0, size = 0, said = false;
  // No name lies on one of our own boards (the panel, its foot, the scale; on a page the card, the ladder, the scale and the two bars of buttons), nor on another name: its words stand on the other side of their point then, or higher or lower (UP); where there is no room at all, or the point itself lies behind a board, it waits.
  // Seen from the seat, never from a head that moves, and looked at five times a second. SIDE: where each name stands now, SEEN: how much of it is there
  const RECT = new Float64Array(24), SIDE = [1, 1, 1, 1], WANT = [1, 1, 1, 1], SEEN = [0, 0, 0, 0], _to = [0, 0, 0], OFF = [0, 0, 0, 0], NOFF = [0, 0, 0, 0], BOX = new Float64Array(16), _box = [0, 0, 0, 0], UP = [0, .2, -.2, .4, -.4, .65, -.65]; let boards = 0, looked = 0;
  TAGS.now = { RECT, SIDE, WANT, SEEN, OFF, BOX, get boards() { return boards; } };   // (for the checks)
  const flat = (v, xr) => { if (!xr) { v.applyMatrix4(set.group.matrixWorld).project(GL.camera); return v; } const d = Math.max(.05, NETKIT.seat() - v.z); return v.set(v.x / d, v.y / d, 0); };
  const board = (x0, y0, x1, y1) => { if (boards < 6) RECT.set([x0, y0, x1, y1], 4 * boards++); };
  function boardsNow(xr) {
    boards = 0; TAGS.now.scale = -1; if (!xr) { for (const id of ['panel', 'ladder', 'viewctl', 'top', 'inscale']) { const e = document.getElementById(id), r = e && e.getBoundingClientRect(), to = r && id === 'viewctl' && e.lastElementChild ? [...e.children].reduce((m, c) => Math.max(m, c.getBoundingClientRect().right), 0) : r && r.right; if (r && r.width > 8 && r.height > 8) { if (id === 'inscale') TAGS.now.scale = 4 * boards; board(2 * r.left / innerWidth - 1, 1 - 2 * r.bottom / innerHeight, 2 * to / innerWidth - 1, 1 - 2 * r.top / innerHeight); } } return; }
    for (const m of XR.panelMeshes || []) { const g = m.visible && m.geometry.parameters, up = .5 - (m.userData.cut || 0); if (!g || !g.width) continue; m.updateWorldMatrix(true, false); let x0 = 9, y0 = 9, x1 = -9, y1 = -9; for (let i = 0; i < 4; i++) { flat(_p.set((i & 1 ? .5 : -.5) * g.width, (i & 2 ? up : -.5) * g.height, 0).applyMatrix4(m.matrixWorld).applyMatrix4(_m), true); x0 = Math.min(x0, _p.x); x1 = Math.max(x1, _p.x); y0 = Math.min(y0, _p.y); y1 = Math.max(y1, _p.y); } board(x0, y0, x1, y1); }
  }
  const under = (x0, y0, x1, y1, more) => { for (let i = 0; i < 4 * boards; i += 4) if (x1 > RECT[i] - more && x0 < RECT[i + 2] + more && y1 > RECT[i + 1] - more && y0 < RECT[i + 3] + more) return true; return false; };
  // (for the names of the body's network too, sets/net_body.js: is there one of a headset's boards in this box, as the seat sees it?)
  TAGS.board = (x0, y0, x1, y1) => TRIP.view.xr && under(x0, y0, x1, y1, .008); TAGS.look = page => { const xr = TRIP.view.xr; if (!xr && !page) return; set.group.updateWorldMatrix(true, false); _m.copy(set.group.matrixWorld).invert(); boardsNow(xr); };
  // (and after TAGS.look(true), on a page too: is a box at that depth clear of every board, and on a page inside the picture?)
  TAGS.clear = (x0, y0, x1, y1, z, high = .62) => { const xr = TRIP.view.xr; flat(_p.set(x0, y0, z), xr); const a = _p.x, b = _p.y; flat(_p.set(x1, y1, z), xr); return !under(Math.min(a, _p.x), Math.min(b, _p.y), Math.max(a, _p.x), Math.max(b, _p.y), .008) && (xr ? Math.max(Math.abs(b), Math.abs(_p.y)) < high : Math.max(Math.abs(a), Math.abs(_p.x)) < .985 && Math.max(Math.abs(b), Math.abs(_p.y)) < .97); };
  // (the same for a name of NETKIT.names: `letters` letters, on one side (1, -1, 2 over, -2 under) of a ball of radius r at a place of obj's own frame)
  TAGS.free = (obj, x, y, z, r, side, letters, high) => { const k = obj.matrixWorld.getMaxScaleOnAxis() * _m.getMaxScaleOnAxis(); _v.set(x, y, z).applyMatrix4(obj.matrixWorld).applyMatrix4(_m); const h = high * Math.max(.35, Math.min(1.2, (NETKIT.seat() - _v.z) / 3.6)), w = .47 * letters * h, X = _v.x, Y = _v.y, Z = _v.z, R = r * k + .2 * h, l = side === 1 ? X + R : side === -1 ? X - R - w : X - w / 2, y0 = Math.abs(side) === 2 ? Y + Math.sign(side) * (R + .22 * h) : Y; return TAGS.clear(l, y0 - .36 * h, l + w, y0 + .36 * h, Z); };
  // (a place of obj's own frame as the seat sees it, after TAGS.look(true): right and up as tangents, and what one of obj's units is long there; in out from j)
  TAGS.seen = (obj, x, y, z, out, j) => { const k = obj.matrixWorld.getMaxScaleOnAxis() * _m.getMaxScaleOnAxis(); _v.set(x, y, z).applyMatrix4(obj.matrixWorld).applyMatrix4(_m); const d = Math.max(.3, NETKIT.seat() - _v.z); out[j] = _v.x / d; out[j + 1] = _v.y / d; out[j + 2] = k / d; };
  // where a name stands on that side of its point, and whether its words are clear of the boards there
  function place(q, c, side, xr, to, off) {
    const rise = (q[4] === undefined ? .14 : q[4]) + (off || 0), zt = Math.max(c[2], -.7), away = NETKIT.seat() - zt, f = away / Math.max(.3, NETKIT.seat() - c[2]); to[0] = c[0] * f + side * (q[5] || .20); to[1] = c[1] * f + rise; to[2] = zt; const h = say.uName.x * Math.max(.35, Math.min(1.2, away / 3.6)), long = side * (.4 + .50 * TAGWORD(q).length) * h;
    if (!xr) {
      // (on a page a name that would run out of the picture comes in as far as it must; nor does it lie under the bar of buttons along the page's top: 62 pixels and half a line)
      const cam = GL.camera, nx = x => _p.set(x, to[1], to[2]).applyMatrix4(set.group.matrixWorld).project(cam).x, x0 = nx(to[0] + long), k1 = (nx(to[0] + long + .1) - x0) / .1, over = Math.abs(x0) - .95; if (over > 0 && x0 * side > 0 && k1 > 0) to[0] -= side * over / k1;
      // (pushed so far in that it would lie on its own point, it stands well over or under that)
      const px = c[0] * f, dy = rise; if (side * (to[0] - px) < .05) to[1] = c[1] * f + (dy < 0 ? -1 : 1) * Math.max(Math.abs(dy), .05 + .95 * h);
      const top = 1 - 2 * 74 / Math.max(300, innerHeight), ny = y => _p.set(to[0], y, to[2]).applyMatrix4(set.group.matrixWorld).project(cam).y, y0 = ny(to[1]), up = (ny(to[1] + .1) - y0) / .1; if (y0 > top && up > 0) to[1] -= (y0 - top) / up;
    }
    flat(_p.set(to[0], to[1] - .4 * h, zt), xr); const ax = _p.x, ay = _p.y; flat(_p.set(to[0] + long, to[1] + .4 * h, zt), xr); _box[0] = Math.min(ax, _p.x); _box[1] = Math.min(ay, _p.y); _box[2] = Math.max(ax, _p.x); _box[3] = Math.max(ay, _p.y); return !under(_box[0], _box[1], _box[2], _box[3], .012) && (xr || (_box[0] > -.99 && _box[2] < .99 && _box[1] > -.99 && _box[3] < .99));
  }
  // (is the box just laid clear of the names before this one, and of the places they all point at?)
  const alone = i => { for (let k = 0; k < i; k++) if (WANT[k] && _box[2] > BOX[4 * k] - .008 && _box[0] < BOX[4 * k + 2] + .008 && _box[3] > BOX[4 * k + 1] - .006 && _box[1] < BOX[4 * k + 3] + .006) return false; return true; };
  function seek(q, c, i, xr) { for (let t = -1; t < UP.length; t++) for (let s = 0; s < 2; s++) { const side = s ? -SIDE[i] : SIDE[i], off = t < 0 ? NOFF[i] : UP[t]; if (place(q, c, side, xr, _to, off) && alone(i)) { NOFF[i] = off; for (let k = 0; k < 4; k++) BOX[4 * i + k] = _box[k]; return side; } } return 0; }
  // the hall's place, all the way out: comes where its roof is a few pixels wide and stays
  const HOME = [0, 0, 0], _h = [0, 0, 0], _u = [0, 0, 0];
  function home(S) {
    const lw = TRIP.own.lw, s = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }; let a = .85 * s((lw - 2.75) / .3) * (1 - (TRIP.view.netOn || 0)); if (a <= 0) return 0;
    NAMES.seen(HOME, _h); _u[1] = Math.pow(10, lw); NAMES.seen(_u, _u); const x = _u[0] - _h[0], y = _u[1] - _h[1], z = _u[2] - _h[2], ez = NETKIT.seat() - _h[2], up = (ez * z - _h[0] * x - _h[1] * y) / Math.hypot(_h[0], _h[1], ez); _u[0] = _u[2] = 0;
    if (lw > 5) a *= s((up - .05) / .2); const d = Math.max(.3, ez) / 3.6; say.dot(2 * MOST, _h, .0085 * d, WHITE, a); say.dot(2 * MOST + 1, _h, .030 * d, WHITE, .8 * a, .0017 * d); return a;
  }
  const listOf = k => { const [o, s] = k.split('.'), T1 = WAYS[o] && WAYS[o].tags; return (T1 && T1[s || o]) || []; };
  const words = () => say.say(L.length ? L.map((q, i) => [TAGWORD(q), [0, 0, 0], 0, SIDE[i], 1]) : [['', [0, 0, 0], 0, 1, 0]]);   // (an empty word, unseen, keeps the lines and dots in the drawing)
  return (S, dt) => {
    const want = (S.tags_on || 0) > .01 ? TAGS.want : key, h = Math.min(.1, dt || .016); on = Math.max(0, Math.min(1, on + (want === key && (S.tags_on || 0) > .5 ? h / .5 : -h / .3)));
    if (on <= 0 && want !== key) { key = want; size = TAGS.lw; L = listOf(key).slice(0, MOST); L.forEach((q, i) => { SIDE[i] = WANT[i] = q[3]; SEEN[i] = OFF[i] = NOFF[i] = 0; }); looked = 0; words(); }
    const show = on > 0 && L.length > 0, spot = home(S); if (spot > 0 && key === '' && !said) { said = true; words(); } say.visible = show || spot > 0; TAGS.at.length = 0; if (!show && !L.length && !spot) return;
    const xr = TRIP.view.xr, wing = WINGS.on.get(WINGS.PLACE[key.split('.')[0]]), e = on * on * (3 - 2 * on); say.uName.x = xr ? NETKIT.degrees(1.6) : Math.max(NETKIT.degrees(.74), NETKIT.pixels(15)); say.uName.z = show ? e : 1; set.group.updateWorldMatrix(true, false); _m.copy(set.group.matrixWorld).invert(); let shows = false; if (wing) for (const k in wing.up) if (wing.up[k].group.visible) { shows = true; break; }      // (nothing is named in the dark, while the place is still being fetched)
    const now = performance.now(), look = now - looked > 200; if (look) { looked = now; boardsNow(xr); } let turned = false;
    L.forEach((q, i) => {
      const s = (wing && wing.up[q[0]]) || (q[0] && GL.sets[q[0]]), g = s && s.group; let there = q[0] ? !!g && g.visible : shows;
      if (there && !q[0]) { const k = Math.pow(10, size - TRIP.view.lw); _v.set(k * q[1][0], k * q[1][1], k * q[1][2]); } else if (there) { g.updateWorldMatrix(true, false); if (typeof q[1] === 'function') { const p = q[1](s, _v); there = !!p; if (p) _v.applyMatrix4(_m); } else _v.set(q[1][0], q[1][1], q[1][2]).applyMatrix4(g.matrixWorld).applyMatrix4(_m); }
      const c = [_v.x, _v.y, _v.z], f = (NETKIT.seat() - Math.max(c[2], -.7)) / Math.max(.3, NETKIT.seat() - c[2]); if (there) TAGS.at.push(c);
      if (there && look) { flat(_p.set(c[0], c[1], c[2]), xr); const lost = under(_p.x, _p.y, _p.x, _p.y, -.006) || !xr && (Math.abs(_p.x) > 1 || _p.y > 1.02 - 2 * 74 / Math.max(300, innerHeight)); WANT[i] = lost ? 0 : seek(q, c, i, xr); }
      SEEN[i] = Math.max(0, Math.min(1, SEEN[i] + (WANT[i] === SIDE[i] ? h / .25 : -h / .2))); if (WANT[i] === -SIDE[i] && SEEN[i] <= 0) { SIDE[i] = WANT[i]; OFF[i] = NOFF[i]; turned = true; } if (WANT[i] === SIDE[i]) OFF[i] = SEEN[i] <= .02 + h / .25 ? NOFF[i] : OFF[i] + (NOFF[i] - OFF[i]) * (1 - Math.exp(-h / .12));
      const to = [0, 0, 0], a = there ? e * SEEN[i] : 0; place(q, c, SIDE[i], xr, to, OFF[i]);
      say.line(i, c, to, .0025, WHITE, a); say.dot(MOST + i, c, .0115 / Math.min(1, f), WHITE, a); const j = 4 * (say.base + i); say.at.iPos[j] = to[0]; say.at.iPos[j + 1] = to[1]; say.at.iPos[j + 2] = to[2]; say.at.iAux[j + 1] = Math.round(255 * +(there && a > 0));
    });
    if (turned) words();
    for (let i = L.length; i < MOST; i++) { say.line(i, WHITE, WHITE, .001, WHITE, 0); say.dot(MOST + i, WHITE, .001, WHITE, 0); } say.sent('iPos', 'iAux', 'iTo', 'iCol');
  };
};
