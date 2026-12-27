// The names on the things: at each stop one or two of what the words speak of are named in the picture itself, large (1.5 degrees in a headset, whatever the size of the place), each with a fine line to the thing it names.
// They come as one arrives, stay for a while, and come again when one points near them. What is named and where is the way file's: tags: { <stop>: [[set, [x, y, z], word, side, dy], ...] } (src/ways/<organ>.js): the set of
// that way's wing it belongs to and the place in that set's own frame (its group's), or '' and the place in the picture as it stands at the stop (view units: for a way whose levels do not turn), or a set and a function of it
// that gives the place in the world, or null (what drifts); the word (tag.<word> in text.json), on which side its name stands (-1 left, 1 right) and how much higher (view units).
// A file of helpers, not a set: they hang in the set trip, in the picture's own units (view units), as the names beside a figure do: the lines and the words keep their size. Its param: tags_on (0 to 1).
//   TAGS.make(K, set)   once, in SETS.trip: its step, called with (S, dt) each frame
//   TAGS.want     '<organ>.<stop>' wanted now, or '' (engine/e4_explore.js); TAGS.lw its size;   TAGS.near(ray)  true when a ray (THREE.Ray, the picture's units) passes near one of them
// (what lies far behind has its name nearer than itself, in the same line of sight, so that all names are as large to the eye; its dot stays on the thing)
const TAGS = { want: '', lw: 0, at: [], near(r) { for (const c of TAGS.at) { const x = c[0] - r.origin.x, y = c[1] - r.origin.y, z = c[2] - r.origin.z, d = Math.hypot(x, y, z); if (d > .1 && (x * r.direction.x + y * r.direction.y + z * r.direction.z) / d > .985) return true; } return false; } };
TAGS.make = function (K, set) {
  const { THREE } = K, MOST = 3, U = NETKIT.uni(), say = NETKIT.names(set, 4, U, { cols: 2, order: 52, lines: 2 * MOST }), _v = new THREE.Vector3(), _p = new THREE.Vector3(), _m = new THREE.Matrix4(), WHITE = [1, 1, 1]; set.group.add(say); say.visible = false; say.material.uniforms.uA = { value: 1 }; U.uNet.value.set(1, 1, 1, 0);
  let key = '', L = [], on = 0, size = 0;
  const listOf = k => { const [o, s] = k.split('.'), T1 = WAYS[o] && WAYS[o].tags; return (T1 && T1[s || o]) || []; };
  return (S, dt) => {
    const want = (S.tags_on || 0) > .01 ? TAGS.want : key, h = Math.min(.1, dt || .016); on = Math.max(0, Math.min(1, on + (want === key && (S.tags_on || 0) > .5 ? h / .5 : -h / .3)));
    if (on <= 0 && want !== key) { key = want; size = TAGS.lw; L = listOf(key).slice(0, MOST); say.say(L.map(q => [T('tag.' + q[2]), [0, 0, 0], 0, q[3], 1])); }
    const show = on > 0 && L.length > 0; say.visible = show; TAGS.at.length = 0; if (!show && !L.length) return;
    const xr = TRIP.view.xr, wing = WINGS.on.get(WINGS.PLACE[key.split('.')[0]]), e = on * on * (3 - 2 * on); say.uName.x = NETKIT.degrees(xr ? 1.6 : .74); say.uName.z = e; set.group.updateWorldMatrix(true, false); _m.copy(set.group.matrixWorld).invert(); let shows = false; if (wing) for (const k in wing.up) if (wing.up[k].group.visible) { shows = true; break; }      // (nothing is named in the dark, while the place is still being fetched)
    L.forEach((q, i) => {
      const s = wing && wing.up[q[0]], g = s && s.group; let there = q[0] ? !!g && g.visible : shows;
      if (there && !q[0]) { const k = Math.pow(10, size - TRIP.view.lw); _v.set(k * q[1][0], k * q[1][1], k * q[1][2]); } else if (there) { g.updateWorldMatrix(true, false); if (typeof q[1] === 'function') { const p = q[1](s, _v); there = !!p; if (p) _v.applyMatrix4(_m); } else _v.set(q[1][0], q[1][1], q[1][2]).applyMatrix4(g.matrixWorld).applyMatrix4(_m); }
      const c = [_v.x, _v.y, _v.z]; let a = there ? e : 0; const side = q[3], zt = Math.max(c[2], -.7), f = (NETKIT.seat() - zt) / Math.max(.3, NETKIT.seat() - c[2]), to = [c[0] * f + side * .20, c[1] * f + (q[4] === undefined ? .14 : q[4]), zt]; if (there) TAGS.at.push(c);
      // (on a page a name that would run out of the picture comes in as far as it must; a thing outside it has none)
      if (!xr && there) { const cam = GL.camera, end = side * (.4 + .47 * T('tag.' + q[2]).length) * say.uName.x * Math.max(.35, Math.min(1.2, (NETKIT.seat() - zt) / 3.6)), nx = x => _p.set(x, to[1], to[2]).applyMatrix4(set.group.matrixWorld).project(cam).x, x0 = nx(to[0] + end), k1 = (nx(to[0] + end + .1) - x0) / .1, over = Math.abs(x0) - .95; if (over > 0 && x0 * side > 0 && k1 > 0) to[0] -= side * over / k1; 
        // (nor does it lie under the bar of buttons along the page's top: 62 pixels and half a line)
        { const top = 1 - 2 * 74 / Math.max(300, innerHeight), ny = y => _p.set(to[0], y, to[2]).applyMatrix4(set.group.matrixWorld).project(cam).y, y0 = ny(to[1]), up = (ny(to[1] + .1) - y0) / .1; if (y0 > top && up > 0) to[1] -= (y0 - top) / up; _p.set(c[0], c[1], c[2]).applyMatrix4(set.group.matrixWorld).project(cam); if (Math.abs(_p.x) > 1 || _p.y > top + .02) a = 0; } }
      say.line(i, c, to, .0025, WHITE, a); say.dot(MOST + i, c, .0115 / Math.min(1, f), WHITE, a); const j = 4 * (say.base + i); say.at.iPos[j] = to[0]; say.at.iPos[j + 1] = to[1]; say.at.iPos[j + 2] = to[2]; say.at.iAux[j + 1] = Math.round(255 * +(there && a > 0));
    });
    for (let i = L.length; i < MOST; i++) { say.line(i, WHITE, WHITE, .001, WHITE, 0); say.dot(MOST + i, WHITE, .001, WHITE, 0); } say.sent('iPos', 'iAux', 'iTo', 'iCol');
  };
};
