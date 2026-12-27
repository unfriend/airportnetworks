// The names on the things: at each stop one or two of what the words speak of are named in the picture itself, large (1.5 degrees in a headset, whatever the size of the place), each with a fine line to the thing it names.
// They come as one arrives, stay for a while, and come again when one points near them. What is named and where is the way file's: tags: { <stop>: [[set, [x, y, z], word, side, dy], ...] } (src/ways/<organ>.js): the set of
// that way's wing it belongs to and the place in that set's own frame (its group's), or '' and the place in the picture as it stands at the stop (view units: for a way whose levels do not turn), or a set and a function of it
// that gives the place in the world, or null (what drifts); the word (tag.<word> in text.json), on which side its name stands (-1 left, 1 right) and how much higher (view units).
// A file of helpers, not a set: they hang in the set trip, in the picture's own units (view units), as the names beside a figure do: the lines and the words keep their size. Its param: tags_on (0 to 1).
//   TAGS.make(K, set)   once, in SETS.trip: its step, called with (S, dt) each frame
//   TAGS.want     '<organ>.<stop>' wanted now, or '' (engine/e4_explore.js); TAGS.lw its size;   TAGS.near(ray)  true when a ray (THREE.Ray, the picture's units) passes near one of them
const TAGS = { want: '', lw: 0, at: [], near(r) { for (const c of TAGS.at) { const x = c[0] - r.origin.x, y = c[1] - r.origin.y, z = c[2] - r.origin.z, d = Math.hypot(x, y, z); if (d > .1 && (x * r.direction.x + y * r.direction.y + z * r.direction.z) / d > .985) return true; } return false; } };
TAGS.make = function (K, set) {
  const { THREE } = K, MOST = 3, DOT = 6, Q = MOST * 2 * (1 + DOT), U = NETKIT.uni(), pos = new Float32Array(Q * 12), col = new Float32Array(Q * 16), geo = new THREE.BufferGeometry(), idx = [];
  for (let i = 0; i < Q; i++) idx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setIndex(idx); for (const k of ['position', 'color']) geo.attributes[k].setUsage(THREE.DynamicDrawUsage);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide }), mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 51; mesh.visible = false; set.group.add(mesh);
  const say = NETKIT.names(set, 4, U, { cols: 2, order: 52 }), _v = new THREE.Vector3(), _m = new THREE.Matrix4(); set.group.add(say); say.visible = false; say.material.uniforms.uA = { value: 1 }; U.uNet.value.set(1, 1, 1, 0);
  // (a line and a dot, each twice: dark and a little wider under the light one)
  const line = (i, a, b, h) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * h, ny = dx / l * h, k = 12 * i; pos.set([a[0] + nx, a[1] + ny, a[2], a[0] - nx, a[1] - ny, a[2], b[0] - nx, b[1] - ny, b[2], b[0] + nx, b[1] + ny, b[2]], k); };
  const dot = (i, c, r) => { for (let j = 0; j < DOT; j++) { const k = 12 * (i + j); for (let q = 0; q < 4; q++) { const a = q ? (2 * j + q - 1) * Math.PI / DOT : 0, l = q ? r : 0; pos[k + 3 * q] = c[0] + l * Math.cos(a); pos[k + 3 * q + 1] = c[1] + l * Math.sin(a); pos[k + 3 * q + 2] = c[2]; } } };
  const tint = (i, n, v, a) => { for (let k = 16 * i, e = k + 16 * n; k < e; k += 4) { col[k] = col[k + 1] = col[k + 2] = v; col[k + 3] = a; } };
  let key = '', L = [], on = 0, size = 0;
  const listOf = k => { const [o, s] = k.split('.'), T1 = WAYS[o] && WAYS[o].tags; return (T1 && T1[s || o]) || []; };
  return (S, dt) => {
    const want = (S.tags_on || 0) > .01 ? TAGS.want : key, h = Math.min(.1, dt || .016); on = Math.max(0, Math.min(1, on + (want === key && (S.tags_on || 0) > .5 ? h / .5 : -h / .3)));
    if (on <= 0 && want !== key) { key = want; size = TAGS.lw; L = listOf(key).slice(0, MOST); say.say(L.map(q => [T('tag.' + q[2]), [0, 0, 0], 0, q[3], 1])); }
    const show = on > 0 && L.length > 0; mesh.visible = say.visible = show; TAGS.at.length = 0; if (!show && !L.length) return;
    const xr = TRIP.view.xr, wing = WINGS.on.get(WINGS.PLACE[key.split('.')[0]]), e = on * on * (3 - 2 * on); say.uName.x = NETKIT.degrees(xr ? 1.6 : .74); say.uName.z = e; set.group.updateWorldMatrix(true, false); _m.copy(set.group.matrixWorld).invert();
    L.forEach((q, i) => {
      const s = wing && wing.up[q[0]], g = s && s.group; let there = q[0] ? !!g && g.visible : !!wing;
      if (there && !q[0]) { const k = Math.pow(10, size - TRIP.view.lw); _v.set(k * q[1][0], k * q[1][1], k * q[1][2]); } else if (there) { g.updateWorldMatrix(true, false); if (typeof q[1] === 'function') { const p = q[1](s, _v); there = !!p; if (p) _v.applyMatrix4(_m); } else _v.set(q[1][0], q[1][1], q[1][2]).applyMatrix4(g.matrixWorld).applyMatrix4(_m); }
      const c = [_v.x, _v.y, _v.z], side = q[3], to = [c[0] + side * .20, c[1] + (q[4] === undefined ? .14 : q[4]), c[2]], a = there ? e : 0; if (there) TAGS.at.push(c); const b = 2 * i * (1 + DOT);
      line(b, c, to, .0052); dot(b + 1, c, .0165); line(b + 1 + DOT, c, to, .0024); dot(b + 2 + DOT, c, .0115); tint(b, 1 + DOT, .01, .75 * a); tint(b + 1 + DOT, 1 + DOT, 1, a);
      const j = 4 * i; say.at.iPos[j] = to[0]; say.at.iPos[j + 1] = to[1]; say.at.iPos[j + 2] = to[2]; say.at.iAux[j + 1] = Math.round(255 * +there);
    });
    tint(2 * L.length * (1 + DOT), Q - 2 * L.length * (1 + DOT), 0, 0); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; say.sent('iPos', 'iAux');
  };
};
