// STAND: what the stand-in sets share, a few lines over FX (sets/look.js) and nothing else. A set that a modeller has
// rebuilt no longer calls it; when none does, this file and its place in build.mjs's SETS go.
//   const A = STAND(K, set);   A.root the set's own frame (moved and scaled where two chapters meet)
//   A.solid(geometry, o, parent)   one solid thing          A.copies(geometry, n, o, parent)   many: .put(i, x, y, z, s, col, turn), .sent()
//   A.beads(n, o, parent)  A.glow(n, o, parent)   .put(i, x, y, z, r, col, light), .sent()      A.links(n, o, parent)   .put(i, a, b, w, col, light)
//   A.nearest(rc, n, P, step, reach, ok)   which of many points a ray points at, or -1
//   A.attr(mesh, name, size, array)   one more number a copy, read by the mesh's move          A.moved()   a test: have these params changed?
const STAND = (K, set) => {
  const { THREE } = K, root = new THREE.Group(), byte = new Map();
  set.group.add(root);
  const sq = c => { if (!byte.has(c)) byte.set(c, (Array.isArray(c) ? c : FX.lin(c)).map(x => Math.round(255 * Math.sqrt(Math.min(1, x))))); return byte.get(c); };
  const add = (e, parent) => { (parent || root).add(e); return e; };
  const solid = (geo, o, parent) => add(new THREE.Mesh(geo, FX.solid(set, Object.assign({ geo }, o))), parent);
  const copies = (geo, n, o, parent) => {
    const g = FX.inst(geo, n), e = add(new THREE.Mesh(g, FX.solid(set, Object.assign({}, o, { geo: g }))), parent), P = g.attributes.iPos, Q = g.attributes.iQuat, C = g.attributes.iTint;
    e.frustumCulled = false;
    e.put = (i, x, y, z, s, col, turn, high) => {
      const p = P.array; p[4 * i] = x; p[4 * i + 1] = y; p[4 * i + 2] = z; p[4 * i + 3] = s;
      if (col) { const c = sq(col); C.array[4 * i] = c[0]; C.array[4 * i + 1] = c[1]; C.array[4 * i + 2] = c[2]; }
      if (turn !== undefined) { Q.array[4 * i + 1] = Math.sin(turn / 2); Q.array[4 * i + 3] = Math.cos(turn / 2); }
      if (high !== undefined) C.array[4 * i + 3] = Math.round(255 * high);
    };
    e.sent = () => { P.needsUpdate = Q.needsUpdate = C.needsUpdate = true; };
    return e;
  };
  const dots = e => { const p = e.at.iPos, c = e.at.iCol; e.put = (i, x, y, z, r, col, light) => { p[4 * i] = x; p[4 * i + 1] = y; p[4 * i + 2] = z; p[4 * i + 3] = r; if (col) { const q = sq(col); c[4 * i] = q[0]; c[4 * i + 1] = q[1]; c[4 * i + 2] = q[2]; } if (light !== undefined) c[4 * i + 3] = Math.round(255 * light); }; return e; };
  const beads = (n, o, parent) => dots(add(FX.beads(set, n, o), parent)), glow = (n, o, parent) => dots(add(FX.glow(set, n, o), parent));
  const links = (n, o, parent) => {
    const e = add(FX.links(set, n, o), parent), T = e.at;
    e.put = (i, a, b, w, col, light) => { T.iA[4 * i] = a[0]; T.iA[4 * i + 1] = a[1]; T.iA[4 * i + 2] = a[2]; T.iA[4 * i + 3] = w; T.iB[4 * i] = b[0]; T.iB[4 * i + 1] = b[1]; T.iB[4 * i + 2] = b[2]; T.iB[4 * i + 3] = w;
      if (col) { const q = sq(col); T.iCol[4 * i] = q[0]; T.iCol[4 * i + 1] = q[1]; T.iCol[4 * i + 2] = q[2]; } if (light !== undefined) T.iCol[4 * i + 3] = Math.round(255 * light); };
    return e;
  };
  const threads = (curves, o, parent) => add(FX.threads(set, curves, o), parent);
  const TYPE = ['', 'float', 'vec2', 'vec3', 'vec4'];
  function attr(e, name, size, array) {
    e.geometry.setAttribute(name, new THREE.InstancedBufferAttribute(array, size)); e.at[name] = array;
    for (const m of [e, ...e.children]) m.material.vertexShader = m.material.vertexShader.replace('void main()', `attribute ${TYPE[size]} ${name};\nvoid main()`);   // (a thread's child is its depth under the lens)
  }
  // which of n points (P: xyz every `step` numbers, in the set's frame) a ray points at: the one it passes nearest to, no further off than reach and a little more the further away it is; ok(i): it is there at all. -1: none
  const inv = new THREE.Matrix4(), ro = new THREE.Vector3(), rd = new THREE.Vector3();
  function nearest(rc, n, P, step, reach, ok) {
    inv.copy(set.group.matrixWorld).invert(); ro.copy(rc.ray.origin).applyMatrix4(inv); rd.copy(rc.ray.direction).transformDirection(inv); let best = 1, at = -1;
    for (let i = 0; i < n; i++) { const x = P[step * i] - ro.x, y = P[step * i + 1] - ro.y, z = P[step * i + 2] - ro.z, a = x * rd.x + y * rd.y + z * rd.z; if (a < .05) continue; const d2 = x * x + y * y + z * z - a * a, w = reach + .006 * a, q = d2 / (w * w); if (q < best && (!ok || ok(i))) { best = q; at = i; } }
    return at;
  }
  // true when any of up to eight numbers differs from the last call's (no list made: called every frame)
  function moved() {
    const q = new Float64Array(8).fill(NaN);
    return (a, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0, h = 0) => {
      if (q[0] === a && q[1] === b && q[2] === c && q[3] === d && q[4] === e && q[5] === f && q[6] === g && q[7] === h) return false;
      q[0] = a; q[1] = b; q[2] = c; q[3] = d; q[4] = e; q[5] = f; q[6] = g; q[7] = h; return true;
    };
  }
  // a plain geometry in one colour (linear), to merge with others
  const part = (geo, col, x = 0, y = 0, z = 0) => { const g = geo.index ? geo.toNonIndexed() : geo; g.translate(x, y, z); g.deleteAttribute('uv'); const n = g.attributes.position.count, c = FX.lin(col), a = new Float32Array(3 * n); for (let i = 0; i < n; i++) a.set(c, 3 * i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  // a place in the set's frame that moves with root: an anchor's answer
  const _p = new THREE.Vector3();
  const at = (x, y, z) => { _p.set(x, y, z).applyMatrix4(root.matrix); return [_p.x, _p.y, _p.z]; };
  // root at a scale s about the point (x, y, z) of its own frame, that point brought to (X, Y, Z)
  const zoom = (s, x, y, z, X, Y, Z) => { root.scale.setScalar(s); root.position.set(X - s * x, Y - s * y, Z - s * z); root.updateMatrix(); };
  return { nearest, root, solid, copies, beads, glow, links, threads, attr, moved, part, at, zoom, lg: (a, b, x) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * x) };
};
