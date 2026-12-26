// What lies round the heart in the chest, dark and out of focus (notes/ht_wall.md): the bag's cut rim, folded back; the edges of both lungs, which breathe; below, the midriff with a wet glow. One smooth body of 7,000 triangles,
// worked out here: no file. It comes up out of the dusk as the figure round the heart goes into it.
//   HT.chest(set, parent)   parent: the branch's frame, millimetres. Gives { mesh, put(lw, t) }
HT.chest = (set, parent) => {
  const D = Math.PI / 180, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f), NA = 104, NV = 40, O = [16, 51];
  // how far the heart reaches in each direction (mm, every 15 degrees from the right, turning up: packages/muscle's heart in this frame)
  const RIM = [58, 67, 84, 91, 90, 88, 72, 60, 52, 50, 52, 56, 62, 76, 87, 93, 93, 90, 84, 75, 66, 56, 52, 52], rim = a => { const x = ((a / (15 * D)) % 24 + 24) % 24, i = Math.floor(x), f = x - i, h = k => RIM[(k + 24) % 24], s = f * f * (3 - 2 * f); return h(i) * (1 - s) + h(i + 1) * s; };
  const n2 = (x, y) => Math.sin(x * 1.3 + 1.7 * Math.sin(y * .9 + .4)) * Math.cos(y * 1.1 + 1.3 * Math.sin(x * .7 + 2)), P = [], C = [], L = [], I = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i < NA; i++) {
    const a = i / NA * 2 * Math.PI, v = j / NV, c = Math.cos(a), s = Math.sin(a), R = rim(a), low = sm(-.35, -.85, s), high = sm(.55, .95, s), side = 1 - Math.max(low, high), w = n2(a * 3, 1.7), w2 = n2(a * 7, 4.1); let r, z, col, lung = 0;
    if (v < .16) { const f = v / .16; r = R * (1.02 + .10 * f); z = -92 + 40 * f + 5 * w; col = mix([.050, .010, .009], [.210, .070, .055], f); }     // (out of the depth behind the heart, up the bag's inner side)
    else if (v < .34) { const f = (v - .16) / .18, t = f * Math.PI; r = R * 1.12 + 5 + 9 * (1 - Math.cos(t)) * .5 + 3 * w2 * f; z = -52 + 5 * w + 13 * Math.sin(t) - 9 * f + 3 * w2; col = mix([.150, .046, .036], [.215, .088, .064], Math.sin(t) * (.7 + .3 * w2)); }     // (its rim, thick and pale, folded over)
    else {   // the lungs' edges left and right, the midriff below, fat and thymus above
      const f = (v - .34) / .66, bulge = Math.sin(Math.min(1, f * 1.7) * Math.PI * .62), lobe = .5 + .5 * Math.cos((a * 2.0) + .6), g = sm(0, .10, f); r = R * 1.12 + 17 + 205 * Math.pow(f, 1.25); lung = side * g;
      z = -58 + 5 * w + g * (side * (44 * bulge * (.82 + .3 * lobe) - 46 * f * f) + low * (20 * bulge - 34 * f) + high * (14 * bulge - 30 * f)) + 3.5 * n2(r * .06, a * 5) * g;
      const spot = .5 + .5 * n2(r * .085 + 3, a * 9), sp2 = .5 + .5 * n2(r * .19, a * 17 + 2); let k = mix([.170, .058, .050], [.225, .096, .082], spot); k = mix(k, [.080, .028, .030], .5 * sp2 * sp2); k = mix(k, [.190, .022, .015], low); k = mix(k, [.230, .120, .045], high * .8); col = mix([.050, .010, .008], k, g); col = mix(col, [.040, .010, .009], sm(.45, 1, f));
    }
    P.push(O[0] + r * c, O[1] + r * s, z); C.push(...col); L.push(lung);
    if (j < NV) { const p = j * NA + i, q = j * NA + (i + 1) % NA; I.push(p, p + NA, q + NA, p, q + NA, q); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aLung', new THREE.Float32BufferAttribute(L, 1)); g.setIndex(I); g.computeVertexNormals(); g.name = 'chest';
  if (g.attributes.normal.getZ(NA * 30) < 0) { const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; for (let i = 0; i < I.length; i += 3) { const x = I[i]; I[i] = I[i + 1]; I[i + 1] = x; } g.setIndex(I); }
  const uChest = { value: new THREE.Vector2(0, 0) }, m = FX.solid(set, { geo: g, rough: .66, coat: .10, wrap: .45, side: THREE.DoubleSide, uniforms: { uChest }, head: '#ifdef attribute\nattribute float aLung;\n#endif\nuniform vec2 uChest;\n', move: 'p += n * (aLung * uChest.y);', last: 'vOn *= uChest.x;' }), e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 3; parent.add(e);     // (after the heart: what it hides is never worked out)
  return { mesh: e, put(lw, t) { const on = sm(-1.18, -1.62, lw) * (1 - sm(-2.35, -2.5, lw)); e.visible = on > .004; uChest.value.set(on, 1.6 * Math.sin(t * 1.35)); } };
};
