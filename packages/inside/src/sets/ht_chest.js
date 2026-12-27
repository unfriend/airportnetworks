// What lies round the heart in the chest, dark and out of focus (notes/ht_wall.md): the bag's cut rim, folded back; the edges of both lungs, which breathe; below, the midriff: muscle that runs outwards from a pale sheet of sinew, under a thin wet
// skin, folded, with its veins. One body of 20,000 triangles, worked out here: no file. It comes up out of the dusk as the figure round the heart goes into it.
//   HT.chest(set, parent)   parent: the branch's frame, millimetres. Gives { mesh, put(lw, t) }
HT.chest = (set, parent) => {
  const D = Math.PI / 180, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f), NA = 160, NV = 64, O = [16, 51];
  // how far the heart reaches in each direction (mm, every 15 degrees from the right, turning up: packages/muscle's heart in this frame)
  const RIM = [58, 67, 84, 91, 90, 88, 72, 60, 52, 50, 52, 56, 62, 76, 87, 93, 93, 90, 84, 75, 66, 56, 52, 52], rim = a => { const x = ((a / (15 * D)) % 24 + 24) % 24, i = Math.floor(x), f = x - i, h = k => RIM[(k + 24) % 24], s = f * f * (3 - 2 * f); return h(i) * (1 - s) + h(i + 1) * s; };
  const n2 = (x, y) => Math.sin(x * 1.3 + 1.7 * Math.sin(y * .9 + .4)) * Math.cos(y * 1.1 + 1.3 * Math.sin(x * .7 + 2)), P = [], C = [], L = [], T = [], I = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NA; i++) {
    const a = i / NA * 2 * Math.PI, v = j / NV, c = Math.cos(a), s = Math.sin(a), R = rim(a), low = sm(-.35, -.85, s), high = sm(.55, .95, s), side = 1 - Math.max(low, high), w = n2(a * 3, 1.7), w2 = n2(a * 7, 4.1); let r, z, col, lung = 0, below = 0;
    if (v < .16) { const f = v / .16; r = R * (1.02 + .10 * f); z = -92 + 40 * f + 5 * w; col = mix([.050, .010, .009], [.210, .070, .055], f); }     // (out of the depth behind the heart, up the bag's inner side)
    else if (v < .34) { const f = (v - .16) / .18, t = f * Math.PI; r = R * 1.12 + 5 + 9 * (1 - Math.cos(t)) * .5 + 3 * w2 * f; z = -52 + 5 * w + 13 * Math.sin(t) - 9 * f + 3 * w2; col = mix([.150, .046, .036], [.215, .088, .064], Math.sin(t) * (.7 + .3 * w2)); }     // (its rim, thick and pale, folded over)
    else {   // the lungs' edges left and right, the midriff below, fat and thymus above
      const f = (v - .34) / .66, bulge = Math.sin(Math.min(1, f * 1.7) * Math.PI * .62), lobe = .5 + .5 * Math.cos((a * 2.0) + .6), g = sm(0, .10, f); r = R * 1.12 + 17 + 205 * Math.pow(f, 1.25); lung = side * g;
      z = -58 + 5 * w + g * (side * (44 * bulge * (.82 + .3 * lobe) - 46 * f * f) + low * (20 * bulge - 34 * f) + high * (14 * bulge - 30 * f)) + 3.5 * n2(r * .06, a * 5) * g; below = low * g;
      z += below * (5.5 * Math.sin(9 * f + 1.6 * n2(a * 2.4, 3.1)) * (1 - .6 * f) + 2.6 * Math.sin(a * 31 + 2.2 * n2(r * .035, a * 2.5)) * sm(.05, .4, f) + 2.4 * n2(r * .10, a * 11));     // (folds across, where the heart has lain on it, and the ridges of its bundles)
      const spot = .5 + .5 * n2(r * .085 + 3, a * 9), sp2 = .5 + .5 * n2(r * .19, a * 17 + 2); let k = mix([.170, .058, .050], [.225, .096, .082], spot); k = mix(k, [.080, .028, .030], .5 * sp2 * sp2); k = mix(k, mix([.150, .072, .056], [.120, .019, .015], sm(.05, .42, f + .10 * w2)), low); k = mix(k, [.230, .120, .045], high * .8); col = mix([.050, .010, .008], k, g); col = mix(col, [.040, .010, .009], sm(.45, 1, f));
    }
    P.push(O[0] + r * c, O[1] + r * s, z); C.push(...col); L.push(lung, below); T.push(a, r);
    if (j < NV && i < NA) { const p = j * (NA + 1) + i, q = p + 1, n = NA + 1; I.push(p, p + n, q + n, p, q + n, q); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aLung', new THREE.Float32BufferAttribute(L, 2)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); g.name = 'chest';
  if (g.attributes.normal.getZ((NA + 1) * 48) < 0) { const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; for (let i = 0; i < I.length; i += 3) { const x = I[i]; I[i] = I[i + 1]; I[i + 1] = x; } g.setIndex(I); }
  const uChest = { value: new THREE.Vector2(0, 0) }, m = FX.solid(set, { geo: g, uv: true, rough: .60, coat: .22, wrap: .35, side: THREE.DoubleSide, uniforms: { uChest, uTile: { value: FLESH.tile() }, uFur: { value: FLESH.fur() } }, head: '#ifdef attribute\nattribute vec2 aLung;\n#endif\nuniform vec2 uChest; varying float vBelow;\n', move: 'p += n * (aLung.x * uChest.y); vBelow = aLung.y;', last: 'vOn *= uChest.x;', fhead: 'uniform sampler2D uTile, uFur;\n' + FLESH.FUR, body: `
vec2 q = vec2(vUv.x * 95.0, vUv.y); float px = max(fwidth(q.x), 0.08 * fwidth(q.y)); vec4 f = flFur(uFur, vec2(q.x, q.y * 0.075), px), t = texture2D(uTile, q * vec2(0.013, 0.011)), l = flFur(uFur, q * 0.8, max(px, fwidth(q.y)));
float b9 = vBelow, sinew = b9 * smoothstep(0.42, 0.66, t.a + 0.0035 * (118.0 - q.y)); vec3 N = normalize(vN), T = normalize(dFdx(vP) + vec3(1e-6)), B = cross(N, T);
m.col *= 0.72 + 0.56 * mix(l.b * 0.6 + t.a * 0.4, f.b, b9); m.col = mix(m.col, vec3(0.200, 0.090, 0.066) * (0.75 + 0.5 * f.b), 0.50 * sinew); m.col *= mix(1.0, mix(0.80, 0.16, smoothstep(75.0, 165.0, q.y)), b9);
float vein = 0.0; for (int i = 0; i < 6; i++) { float k = float(i), a = 3.62 + 0.40 * k + 0.13 * sin(q.y * 0.031 + k * 2.1) + 0.045 * sin(q.y * 0.093 + k * 4.0), c = a + (0.05 + 0.0011 * (q.y - 90.0)) * (fract(k * 0.5) > 0.2 ? 1.0 : -1.0) + 0.03 * sin(q.y * 0.07 + k); float w = 1.9 - 0.0055 * (q.y - 70.0); vein = max(vein, 1.0 - smoothstep(w - 0.9, w, abs(vUv.x - a) * q.y)); if (q.y > 92.0) vein = max(vein, 1.0 - smoothstep(0.5 * w - 0.5, 0.6 * w, abs(vUv.x - c) * q.y)); }
vein *= b9; m.col = mix(m.col, vec3(0.105, 0.020, 0.040), 0.72 * vein); vec2 r9 = mix((l.rg - 0.5) * 0.35, (f.rg - 0.5) * vec2(0.40, 0.10), b9); m.n = normalize(m.n + T * r9.x + B * r9.y); m.coat *= 0.35 + 1.3 * smoothstep(0.35, 0.7, t.a); m.rough = mix(0.62, 0.42, sinew); m.coat *= mix(0.45, 1.0, b9);
` }), e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 3; parent.add(e);     // (after the heart: what it hides is never worked out)
  return { mesh: e, put(lw, t) { const on = sm(-1.18, -1.62, lw) * (1 - sm(-2.35, -2.5, lw)); e.visible = on > .004; uChest.value.set(on, 1.6 * Math.sin(t * 1.35)); } };
};
