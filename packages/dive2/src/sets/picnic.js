// The picnic (WP4; src/SPEC.md sections 2 to 5): the blanket on the meadow and what lies on it, the grass about it blade
// by blade, and about twenty people near by (generic, no faces). The person on the blanket is body.js's: it lies on its
// back with its head to the north-west (DGR.head), on the blanket's top (DGR.bodyGy body units over the body's origin).
// Its frame: the park's axes (x east, y up, -z north), one unit half of size_picnic, its origin DGR.gy units under the
// spot's ground: the blanket's middle. Its child, the body, has its origin under the blanket's middle.
// What it draws (focus-relative, float32):
//   the ground   from Z DGR.swapPicnic in (city.js's shader: the same pixels as the park's at the swap)
//   the grass    blades within DPIC.grassR of the spot, each coloured as the ground under it until it is a few pixels
//                long, fading out towards DPIC.grassR (the ground's own grain beyond)
//   the blanket  and a basket, a bottle, a book: one mesh (a tartan of ours); a point of the blanket's colour while it is
//                under DPIC.meshPx pixels (the picnic's speck)
//   the people   dgrPeople (park.js): points, then meshes

const DPIC = {
  grassR: 3.2, grassN: 14000, blade: [0.05, 0.11],   // m: the grass's reach about the spot; blades; their height (drawn)
  people: 20, near: 4, far: 30,                       // the picnic's people, m from the spot
  meshPx: 3,                                          // the blanket: a point under this many pixels long
  stage: 0.42,                                        // how far the stage dims as the body turns to glass (the look review)
};

SETS.picnic = function (K) {
  const { THREE } = K, set = K.newSet('picnic'), Lkey = DIVE_LKEY.picnic, L = ZL(Lkey), unitM = ZF('size_picnic') / 2, gy = DGR.gy;
  const rb = Math.pow(10, ZL(DIVE_LKEY.body) - L), [bl, bw, bt] = DGR.blanket;
  const child = { at: [0, gy + bt / unitM - DGR.bodyGy * rb, 0], q: [0, 0, 0, 1] };
  const SP = [0, gy, 0], S = {};
  // the blanket's long axis (feet to head: towards DGR.head) and across it, in [east, north]
  const hb = DGR.head * Math.PI / 180, ax = [Math.sin(hb), Math.cos(hb)], ac = [ax[1], -ax[0]];
  const onBlanket = (e, n, m) => Math.abs(e * ax[0] + n * ax[1]) < bl / 2 + m && Math.abs(e * ac[0] + n * ac[1]) < bw / 2 + m;
  const st = Z => {
    const pxm = divePxu(1) / Math.pow(10, Z) * 2;
    return { pxm, ground: Z <= DGR.swapPicnic, grass: Z <= DGR.swapPicnic + 0.4, blanket: bl * pxm >= DPIC.meshPx };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'body', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      const U = dgrU(THREE);
      // (the metres of a point of this frame, less the focus, as [x, y, z] units)
      const at = (e, h, n) => [e / unitM - F[0], gy + h / unitM - F[1], -n / unitM - F[2]];
      if (!S.ground) {
        S.geo = dgrGround(THREE, F, gy, unitM, SP, 2e-5, 40, 1.3, 48);
        S.gm = dgrGroundMat(K, set, unitM);
        S.ground = new THREE.Mesh(S.geo, S.gm); S.ground.renderOrder = 22; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      if (!S.mesh) {
        // One mesh (one draw) for the grass, the blanket and what lies on it: aK 0 a thing in its vertex colour, 1 the
        // blanket's tartan (aUV its u, v in metres), 2 a blade of grass (aB its foot, m east and north of the spot; aH 0 at
        // the foot, 1 at the tip; aT a tint). The grass and the blanket show by turns of their own (uG, uB: the others
        // fold away in the vertex shader).
        const MP = [], MN = [], MC = [], MK = [], MUV = [], MB = [], MH = [];
        const put = (p, n, c, k, uv, b, h) => { MP.push(...p); MN.push(...n); MC.push(...c); MK.push(k); MUV.push(...uv); MB.push(...b); MH.push(h); };
        // the grass: blades on a jittered disc about the spot, none under the blanket
        const r = dgrRng(515), N = DPIC.grassN;
        let nG = 0;
        for (let i = 0; nG < N && i < N * 4; i++) {
          const a = r() * 2 * Math.PI, d = DPIC.grassR * Math.sqrt(r()), e = Math.cos(a) * d, n = Math.sin(a) * d;
          if (onBlanket(e, n, 0.03)) continue;
          const h = DPIC.blade[0] + (DPIC.blade[1] - DPIC.blade[0]) * r(), yaw = r() * 2 * Math.PI, lean = (r() - 0.5) * 0.6, wd = 0.0025 + 0.002 * r(), t = r();
          const cx = Math.cos(yaw) * wd, cy = Math.sin(yaw) * wd, lx = Math.cos(yaw + 1.57) * lean * h, ly = Math.sin(yaw + 1.57) * lean * h;
          put(at(e - cx, 0, n - cy), [0, 1, 0], [t, 0, 0], 2, [0, 0], [e, n], 0);
          put(at(e + cx, 0, n + cy), [0, 1, 0], [t, 0, 0], 2, [0, 0], [e, n], 0);
          put(at(e + lx, h, n + ly), [0, 1, 0], [t, 0, 0], 2, [0, 0], [e, n], 1);
          nG++;
        }
        S.nG = nG;
        // the blanket (a little crumpled), its edge down to the grass
        const nu = 24, nv = 20, crumple = (u, v) => 0.004 * (dgrNoise(u * 3.1 + 1.7, v * 3.1 + 4.2) - 0.5) + 0.003 * Math.max(0, 1 - Math.abs(Math.abs(u) - bl / 2) * 12);
        const en = (u, v) => [u * ax[0] + v * ac[0], u * ax[1] + v * ac[1]];
        const bp = (u, v) => { const q = en(u, v); return at(q[0], bt + crumple(u, v), q[1]); };
        const Z0 = [0, 0];
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const u0 = -bl / 2 + bl * i / nu, u1 = -bl / 2 + bl * (i + 1) / nu, v0 = -bw / 2 + bw * j / nv, v1 = -bw / 2 + bw * (j + 1) / nv;
          for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]]) put(bp(u, v), [0, 1, 0], [1, 1, 1], 1, [u, v], Z0, 0);
        }
        const edge = (u0, v0, u1, v1) => { const a = bp(u0, v0), c = bp(u1, v1), p0 = en(u0, v0), p1 = en(u1, v1), a0 = at(p0[0], 0, p0[1]), c0 = at(p1[0], 0, p1[1]);
          for (const p of [a0, c0, c, a0, c, a]) put(p, [0, 1, 0], [0.5, 0.15, 0.12], 0, [0, 0], Z0, 0); };
        for (let i = 0; i < nu; i++) { const u0 = -bl / 2 + bl * i / nu, u1 = u0 + bl / nu; edge(u0, -bw / 2, u1, -bw / 2); edge(u1, bw / 2, u0, bw / 2); }
        for (let j = 0; j < nv; j++) { const v0 = -bw / 2 + bw * j / nv, v1 = v0 + bw / nv; edge(bl / 2, v0, bl / 2, v1); edge(-bl / 2, v1, -bl / 2, v0); }
        // a box on the blanket or the grass: centre (u, v along the blanket), its foot at h, sizes, turned by a about up
        const box = (u, v, h, du, dh, dv, a, col) => {
          const ca = Math.cos(a), sa = Math.sin(a);
          const c = (x, y, z) => { const q = en(u + x * du / 2 * ca - z * dv / 2 * sa, v + x * du / 2 * sa + z * dv / 2 * ca); return at(q[0], h + (y + 1) * dh / 2, q[1]); };
          const dir = (x, z) => { const q = en(x * ca - z * sa, x * sa + z * ca); return [q[0], 0, -q[1]]; };
          const F4 = [[[0, 1, 0], [-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], [dir(1, 0), [1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]],
            [dir(-1, 0), [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]], [dir(0, 1), [1, -1, 1], [1, 1, 1], [-1, 1, 1], [-1, -1, 1]], [dir(0, -1), [-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]]];
          for (const f of F4) for (const q of [f[1], f[2], f[3], f[1], f[3], f[4]]) put(c(...q), f[0], col, 0, [0, 0], Z0, 0);
        };
        box(-0.75, 1.05, 0, 0.44, 0.27, 0.30, 0.2, [0.55, 0.40, 0.22]);         // a basket, on the grass by the feet
        box(-0.75, 1.05, 0.27, 0.46, 0.03, 0.32, 0.2, [0.48, 0.34, 0.18]);      // its lid
        box(0.55, 0.62, bt, 0.21, 0.035, 0.15, -0.4, [0.20, 0.36, 0.62]);       // a book
        box(-0.35, 0.95, 0, 0.075, 0.30, 0.075, 0, [0.30, 0.55, 0.40]);          // a bottle
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(MP, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(MN, 3));
        g.setAttribute('aCol', new THREE.Float32BufferAttribute(MC, 3));
        g.setAttribute('aK', new THREE.Float32BufferAttribute(MK, 1));
        g.setAttribute('aUV', new THREE.Float32BufferAttribute(MUV, 2));
        g.setAttribute('aB', new THREE.Float32BufferAttribute(MB, 2));
        g.setAttribute('aH', new THREE.Float32BufferAttribute(MH, 1));
        g.computeBoundingSphere();
        S.nB = MK.length / 3 - nG;
        const m = new THREE.ShaderMaterial({
          uniforms: Object.assign({}, U, { uPx: K.U.uPx, uMU: { value: unitM }, uGR: { value: DPIC.grassR }, uG: { value: 0 }, uB: { value: 0 }, uStage: { value: 1 } }),
          vertexShader: `attribute vec3 aCol; attribute float aK, aH; attribute vec2 aUV, aB; uniform float uPx, uMU, uG, uB;
varying vec3 vN, vC; varying vec2 vUV, vB; varying float vK, vH, vL;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  vN = normal; vC = aCol; vK = aK; vUV = aUV; vB = aB; vH = aH;
  vL = ${((DPIC.blade[0] + DPIC.blade[1]) / 2).toFixed(3)} / uMU * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6);
  if ((aK > 1.5 && uG < 0.5) || (aK < 1.5 && uB < 0.5)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
          fragmentShader: `${DIVE_OCTAVE}
${DGEO_OCT}
${DGR_UNI}
uniform float uGR, uStage;
varying vec3 vN, vC; varying vec2 vUV, vB; varying float vK, vH, vL;
// (the person's contact shadow on the blanket: soft capsules under the trunk, head, arms and legs, in the blanket's u, v
// metres; body.js's figure lies along the blanket's long axis, P's y along u, P's x along v)
float dpSeg(vec2 p, vec2 a, vec2 b, float r) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r; }
float dpShade(vec2 q) {
  vec2 p = vec2(abs(q.y), q.x);
  float d = dpSeg(p, vec2(0.0, ${(-0.08 * DBODY.k).toFixed(4)}), vec2(0.0, ${(0.50 * DBODY.k).toFixed(4)}), ${(0.15 * DBODY.k).toFixed(4)});
  d = min(d, dpSeg(p, vec2(0.0, ${(0.72 * DBODY.k).toFixed(4)}), vec2(0.0, ${(0.80 * DBODY.k).toFixed(4)}), ${(0.075 * DBODY.k).toFixed(4)}));
  d = min(d, dpSeg(p, vec2(${(0.20 * DBODY.k).toFixed(4)}, ${(0.48 * DBODY.k).toFixed(4)}), vec2(${(0.25 * DBODY.k).toFixed(4)}, ${(-0.16 * DBODY.k).toFixed(4)}), ${(0.03 * DBODY.k).toFixed(4)}));
  d = min(d, dpSeg(p, vec2(${(0.09 * DBODY.k).toFixed(4)}, ${(-0.04 * DBODY.k).toFixed(4)}), vec2(${(0.11 * DBODY.k).toFixed(4)}, ${(-0.84 * DBODY.k).toFixed(4)}), ${(0.055 * DBODY.k).toFixed(4)}));
  return 1.0 - 0.38 * (1.0 - smoothstep(-0.03, 0.07, d));
}
${DGR_FINE}
${DGR_LAMBERT}
void main() {
  if (vK > 1.5) {
    // a blade: the ground's own colour under it until it is a few pixels long, fading out towards the grass's reach
    float here = 0.0;
    vec3 g = dgrFine(vB, vec3(vB.x, 0.0, -vB.y) * 0.001, uPxM, here);
    vec3 b = mix(vec3(0.06, 0.09, 0.04), vec3(0.26, 0.40, 0.10), uDay) * mix(0.55, 1.15, vH) * (0.8 + 0.4 * vC.r);
    float w = smoothstep(2.0, 7.0, vL) * (1.0 - smoothstep(0.6 * uGR, uGR, length(vB)));
    // (the stage dims about the glass body, back to the ground's own brightness towards the grass's reach: no ring)
    float sg = mix(uStage, 1.0, smoothstep(0.35 * uGR, uGR, length(vB)));
    gl_FragColor = vec4(mix(g, b, w) * sg, 1.0);
    return;
  }
  vec3 c = vC;
  if (vK > 0.5) {
    // the tartan (ours): red ground, cream and green bands both ways, a fine dark line
    vec2 q = fract(vUV / 0.32);
    float a = step(0.62, q.x) * step(q.x, 0.86), b = step(0.62, q.y) * step(q.y, 0.86), l = step(abs(q.x - 0.3), 0.012) + step(abs(q.y - 0.3), 0.012);
    c = mix(vec3(0.70, 0.13, 0.12), vec3(0.93, 0.86, 0.70), 0.5 * (a + b) * (0.45 + 0.55 * uStage));   // (the cream softens as it dims)
    c = mix(c, vec3(0.16, 0.38, 0.22), a * b * 0.7);
    c = mix(c, vec3(0.08, 0.08, 0.10), min(l, 1.0) * 0.6);
    // a weave once a thread spans pixels; the person's contact shadow
    c *= 1.0 + 0.07 * sin(vUV.x * 900.0) * sin(vUV.y * 900.0) * smoothstep(3.0, 8.0, vL);
    c *= dpShade(vUV);
  }
  // the stage dims as the body turns to glass (uStage 1 at rest): value down, saturation down, so the glass body and its
  // organs stand lit on a dark wine ground (the synapse's navy)
  vec3 o = c * dgrLight(normalize(vN));
  float gy = dot(o, vec3(0.3, 0.6, 0.1));
  gl_FragColor = vec4(mix(vec3(gy), o, 0.35 + 0.65 * uStage) * uStage, 1.0);
}`,
          side: THREE.DoubleSide,
        });
        diveClip(m, { shell: true });
        set.mats.push(m);
        S.mesh = new THREE.Mesh(g, m); S.mesh.renderOrder = 22.5; S.mesh.frustumCulled = false; S.mesh.visible = false;
        set.group.add(S.mesh);
        S.mgeo = g; S.mm = m;
        return true;
      }
      // the people near by, on the meadow, never on the blanket; their dots and the blanket's (the speck) in one draw
      S.people = dgrPeople(K, set, dgrCrowd(303, DPIC.people, DPIC.near, DPIC.far, (e, n) => !onBlanket(e, n, 1.5) && dgrCls(e, n, 1, [0, 0, 0, 0])[1] > 0.9), unitM, gy, F, 24);
      S.dots = dgrDots(K, set, S.people.dots.concat([{ p: at(0, bt, 0), c: [0.78, 0.40, 0.32], sz: Math.sqrt(bl * bw) / unitM, k: 4 }]), unitM, 23.5);
      S.ground.visible = S.dots.pts.visible = false;
      set.prime = [S.geo, S.mgeo, S.dots.geo, S.people.geo];
      return false;
    },
    update(P) {
      const Z = P.dz, w = st(Z);
      if (!S.people) return;
      dgrFrame(Z);
      S.ground.visible = w.ground;
      S.geo.setDrawRange(0, dgrGroundCount(S.geo, Math.pow(10, L - Z)));
      S.mm.uniforms.uG.value = w.grass ? 1 : 0; S.mm.uniforms.uB.value = w.blanket ? 1 : 0;
      // (from Z alone: body.js's glass window, its coming in; 1 exactly until the glass starts)
      const gl = DBODY.glass, lb = ZL(DIVE_LKEY.body) - Z, gt = Math.min(1, Math.max(0, (lb - gl[0]) / (gl[1] - gl[0])));
      S.mm.uniforms.uStage.value = 1 - dxAb('stage', DPIC.stage) * gt * gt * (3 - 2 * gt);   // (dxAb: the bench's dive2.stage)
      S.mesh.visible = w.grass || w.blanket;
      S.dots.pts.visible = true; S.dots.mat.uniforms.uW.value = w.blanket ? 0 : 1;
      dgrShadowsOn(S.dots.geo, S.people.shadowN);   // (the people's shadows lead this draw: the bench's dive2.shadows)
      S.people.update(w.pxm);
    },
    // the ground fills the view while it draws
    cover(Z) { return st(Z).ground ? 1 : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('picnic')) || !S.people) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const w = st(Z), pc = S.people.counts(w.pxm);
      return {
        draws: (w.ground ? 1 : 0) + (w.grass || w.blanket ? 1 : 0) + 1 + pc.draws,
        tris: (w.ground ? dgrGroundCount(S.geo, Math.pow(10, lf)) / 3 : 0) + (w.grass ? S.nG : 0) + (w.blanket ? S.nB : 0) + pc.tris,
        // (the people's shadow dots, park.js's dgrPeople, stay drawn once the people are meshes: only the people's own hide)
        points: (w.blanket ? 0 : 1) + S.people.dots.length - (pc.draws ? S.people.dots.length - S.people.shadowN : 0), segs: 0,
      };
    },
  });
  return set;
};
