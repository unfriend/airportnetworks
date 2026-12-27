// The liver cut open, from its own skin down to our cell's neighbours: one unbroken cut, in plates one inside the other (models/lv_cut.py: what they are and how they were made; notes/lv_cut.md).
// Each plate is a net of corners that lies as the cut lies (its heights along the way your eyes look at it), with a picture of its colour and light and one of the way its skin faces. Three are on
// show: the finest that fits the view, the one round it, and the next for all the rest; the finer comes in over the coarser, whose picture it was drawn from. The wet gleam alone is worked out live.
//   lvCutSet.prep(ms)      true when the file is there (packages/inside/data/lv_cut.bin)
//   lvCutSet.bits(K, o)    in pieces. o: { TRIP, world, ride: { uniforms, depth } } (src/wings/liver.js). Its frame: micrometres, 0 our cell, y out of the liver, z towards who looks
//   S.cut_wide             how much wider than true all is drawn just now (our cell with it);  S.cut_in  how much of it has come over the liver's skin, 0 to 1
const lvCutSet = (() => {
  let F = null; const TYPE = { u8: Uint8Array, s16: Int16Array, u16: Uint16Array };
  function open() {
    const f = { ready: false, error: null, pics: {} }, ask = () => fetch(HOST.pkgUrl('inside', 'data/lv_cut.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); });
    ask().catch(ask).then(b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }).then(ab => {
      const d = new DataView(ab), n = d.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))), base = Math.ceil((8 + n) / 4) * 4; f.meta = H.meta; f.arr = k => { const [o, len, t] = H.arrays[k]; return new TYPE[t](ab, base + o, len); };
      return Promise.all(Object.entries(H.images).map(([k, [o, len, mime]]) => createImageBitmap(new Blob([new Uint8Array(ab, base + o, len)], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { f.pics[k] = b; })));
    }).then(() => { f.ready = true; }).catch(e => { f.error = new Error(`the liver's cut could not be read: ${e.message}`); });
    return f;
  }
  const VERT = `
uniform highp mat3 uBk, uBp, uBc; uniform highp vec4 uK; uniform highp vec2 uHi; uniform highp float uWc; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV, vT;
FX_HEAD
void main() {
highp vec3 q = vec3((position.x - 0.5) * uK.x, (0.5 - position.y) * uK.x, uHi.x + uHi.y * position.z), T = uBk * q; vUv = position.xy; vT = T;
highp vec3 b = T * uBp; vUp = vec2(b.x / uK.y + 0.5, 0.5 - b.y / uK.y); b = T * uBc; vUc = vec2(b.x, b.y) / uWc;
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P;
vec4 c1 = fxClip(P); LV_NIGH gl_Position = c1;
}
`;
  const FRAG = `
uniform sampler2D uCk, uCp, uNk, uNp; uniform highp mat3 uBk, uBp, uTurn; uniform highp vec4 uK, uLv, uSee, uOwn; uniform vec4 uHaze; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV, vT;
FX_HEAD
vec3 nor(vec3 t) { vec2 n = t.xy * 2.0 - 1.0; return vec3(n, sqrt(max(1.0 - dot(n, n), 0.03))); }
void main() {
if (uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.465) discard;   // (there lies the finer one)
vec2 u = abs(vUv - 0.5) * 2.0; if (uLv.y > 0.5 && max(u.x, u.y) > 0.93) discard;
if (uOwn.z > 0.0) { highp vec2 o = (vT.xz - uOwn.xy) / uOwn.zw; o *= o; if (dot(o, o) < 1.0) discard; }   // (our own cell, once that opens: it is the cell's own set's by then)
float e = max(u.x, u.y) + 0.018 * sin(vUv.x * 61.0 + 2.0 * sin(vUv.y * 37.0)) * sin(vUv.y * 53.0), w = (1.0 - smoothstep(0.84, 0.975, e)) * uK.z;
vec3 c = vec3(0.0), n = vec3(0.0); float g = 0.0;
if (w > 0.002) { vec3 a = texture2D(uCk, vUv).rgb, t = texture2D(uNk, vUv).rgb; c = a * w; n = (uBk * nor(t)) * w; g = t.b * w; }
if (w < 0.998) { vec3 a = texture2D(uCp, vUp).rgb, t = texture2D(uNp, vUp).rgb; c += a * (1.0 - w); n += (uBp * nor(t)) * (1.0 - w); g += t.b * (1.0 - w); }
highp float d = length(vV); vec3 V = vV / d, N = normalize(uTurn * n); c *= c * 1.55;
float nv = clamp(dot(N, V), 0.0, 1.0), f = 0.03 + 0.5 * exp2(-9.28 * nv); vec3 H = normalize(uKey + V), R = 2.0 * dot(N, V) * N - V; float s = clamp(dot(N, H), 0.0, 1.0), wet = g * g;
// (wet: the lamp's glint, sharp in a broader sheen, and what lies about, warm and dark, a little brighter where the opening is)
vec3 sh = uKeyC * (wet * uLv.w * (pow(s, 180.0) * 0.55 + pow(s, 24.0) * 0.06)) + vec3(0.34, 0.25, 0.22) * (f * wet * (0.25 + 0.75 * smoothstep(-0.1, 0.9, R.y)));
c = c * (1.0 - 0.2 * wet) + sh * min(1.0, 0.15 + 2.6 * max(c.r, c.g));
float x = max(d - uHaze.w, 0.0), far = 1.0 - exp2(-x * x * 0.020); c = mix(c, uHaze.rgb, far);
gl_FragColor = vec4(fxFin(c * uGain.w), uA * smoothstep(uSee.x, uSee.x - uSee.y, length(vT.xz) * (1.0 + 0.05 * sin(vT.x * 0.0007 + 2.0 * sin(vT.z * 0.0005)))));
}
`;
  // the red cells near our cell, bodies of their own: each goes from its place in the row to the next one's (models/lv_cut.py, ways)
  const REDV = `
attribute highp vec4 iA, iB; attribute highp vec3 iT, iU; attribute vec3 iN, iM; uniform highp float uFlow, uGrow; varying vec3 vN; varying highp vec3 vV; varying vec2 vC;
FX_HEAD
void main() {
highp float t = uFlow, t2 = t * t, t3 = t2 * t, k = 3.0 * t2 - 2.0 * t3; highp vec3 c = mix(iA.xyz, iB.xyz, k) + iT * (t3 - 2.0 * t2 + t) + iU * (t3 - t2), way = normalize(mix(iT, iU, t)), a = normalize(mix(iN, iM, t)), b = normalize(cross(a, way)), e = cross(b, a);
vec3 q = position; float r2 = dot(q.xz, q.xz); q.y += 0.16 * r2; q.x *= 0.95; highp float size = 3.75 * mix(iA.w, iB.w, k) * uGrow;
highp vec3 P = c + (b * q.x + a * q.y + e * q.z) * size; mat4 W = uSI * modelMatrix; mat3 T = mat3(W); vec3 n = normal - vec3(q.x, 0.0, q.z) * 0.30 * sign(normal.y) * 0.0;
vN = normalize(T * (b * n.x + a * n.y + e * n.z)); P = (W * vec4(P, 1.0)).xyz; vV = fxEye() - P; vC = vec2(sqrt(r2), iA.w);
vec4 c1 = fxClip(P); LV_NIGH gl_Position = c1;
}
`, REDF = `
uniform vec4 uHaze; varying vec3 vN; varying highp vec3 vV; varying vec2 vC;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d, N = normalize(vN); float l = clamp(dot(N, uKey) * 0.62 + 0.38, 0.0, 1.0), up = 0.5 + 0.5 * N.y, thin = 1.0 - smoothstep(0.1, 0.75, vC.x), nv = clamp(dot(N, V), 0.0, 1.0);
vec3 c = vec3(0.235, 0.0085, 0.009) * (1.0 + 0.35 * thin) * (vec3(1.75, 1.35, 1.2) * l * l + vec3(0.36, 0.26, 0.25) * up) + vec3(0.10, 0.006, 0.006) * (1.0 - nv) * (1.0 - nv);
float s = clamp(dot(N, normalize(uKey + V)), 0.0, 1.0); c += uKeyC * (pow(s, 48.0) * 0.050 + pow(s, 9.0) * 0.012);
float x = max(d - uHaze.w, 0.0); c = mix(c, uHaze.rgb, 1.0 - exp2(-x * x * 0.020)); gl_FragColor = vec4(fxFin(c * uGain.w), uA);
}
`;
  const disc = () => { const p = [], n = 9; for (let i = 0; i < n; i++) { const a = Math.PI * (i / (n - 1) - .5), r = Math.cos(a), q = r * r; p.push(new THREE.Vector2(Math.max(r, 0), Math.sign(Math.sin(a)) * 2 * Math.sqrt(Math.max(1 - q, 0)) * (.0518 + .50065 * q - .2807 * q * q))); } p[4].y = 0; const g = new THREE.LatheGeometry(p, 14); g.computeVertexNormals(); return g; };
  function* bits(K, o) {
    const set = K.newSet('lv_cut'), L = o.TRIP.level(set, o.world), M = F.meta, P = M.plates, NN = M.net, LAST = P.length - 1, v1 = v => ({ value: v }), D = Math.PI / 180, nigh = t => t.replace('LV_NIGH', o.ride ? o.ride.depth : '').replace('FX_HEAD', () => 'FX_HEAD\n' + (o.ride ? 'uniform highp float uNigh;' : ''));
    const tex = k => { const t = new THREE.Texture(F.pics[k]); t.flipY = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.name = 'lv_cut/' + k; if (set.own) set.own(t); return t; };
    // (which corners make the net: all of them, and every second one)
    const net = step => { const m = (NN - 1) / step, I = new Uint32Array(m * m * 6); let i = 0; for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const a = (y * NN + x) * step, b = a + step, c = a + NN * step, d = c + step; I[i++] = a; I[i++] = c; I[i++] = b; I[i++] = b; I[i++] = c; I[i++] = d; } return new THREE.BufferAttribute(I, 1); };
    const full = net(1); yield; const half = net(2); yield; const L3 = P.map(p => { const e = p.tilt * D, c = Math.cos(e), s = Math.sin(e); return new THREE.Matrix3().set(1, 0, 0, 0, c, s, 0, -s, c); }), U = { uTurn: v1(new THREE.Matrix3()), uHaze: v1(new THREE.Vector4(.034, .0085, .0065, 3.3)), uSee: v1(new THREE.Vector4(1e9, 1, 0, 0)), uOwn: v1(new THREE.Vector4(M.own[0], M.own[1], 0, 0)) };
    const C = [], N = []; for (const p of P) { C.push(tex('c' + p.k)); yield; N.push(tex('n' + p.k)); yield; }
    const all = []; for (let i = 0; i <= LAST; i++) {
      const p = P[i], j = Math.max(i - 1, 0), g = new THREE.BufferGeometry(), h = F.arr('h' + p.k), pos = new Uint16Array(NN * NN * 4); yield;
      // (the heights are kept as steps from corner to corner: next to nothing where the cut is even)
      for (let y = 0, j = 0; y < NN; y++) { let run = 0; for (let x = 0; x < NN; x++, j++) { run = (run + h[j]) & 65535; const up = y ? pos[4 * (j - NN) + 2] : 0, v = (run + up) & 65535; pos[4 * j] = Math.round(65535 * x / (NN - 1)); pos[4 * j + 1] = Math.round(65535 * y / (NN - 1)); pos[4 * j + 2] = v; } } yield;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 4, true)); g.setIndex(i & 1 ? half : full); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
      const u = Object.assign({ uCk: v1(C[i]), uNk: v1(N[i]), uCp: v1(C[j]), uNp: v1(N[j]), uBk: v1(L3[i]), uBp: v1(L3[j]), uBc: v1(L3[Math.min(i + 1, LAST)]), uWc: v1((P[i + 1] || p).w), uK: v1(new THREE.Vector4(p.w, P[j].w, 1, 0)), uHi: v1(new THREE.Vector2(p.lo, p.hi - p.lo)), uLv: v1(new THREE.Vector4(0, 0, 0, 1)) }, U, o.ride && o.ride.uniforms);
      const m = FX.shader(set, 'lv-cut', nigh(VERT), FRAG, {}, u); m.side = THREE.DoubleSide; m.blending = THREE.NormalBlending; m.transparent = i < 2; m.depthWrite = true;
      const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.visible = false; e.name = 'lv ' + p.k; e.renderOrder = i < 2 ? 1 - i * .1 : -i * .1; L.g.add(e); all.push(e); yield;
    }
    // the red cells
    const W = F.arr('ways'), nW = M.ways, G = new THREE.InstancedBufferGeometry(), d0 = disc(); G.setIndex(d0.index); G.setAttribute('position', d0.attributes.position); G.setAttribute('normal', d0.attributes.normal); G.instanceCount = nW; G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    { const A = [['iA', 0, 4, [.01, .01, .01, .001]], ['iB', 4, 4, [.01, .01, .01, .001]], ['iT', 8, 3, .001], ['iU', 11, 3, .001], ['iN', 14, 3, 1e-4], ['iM', 17, 3, 1e-4]]; for (const [name, at, n, k] of A) { const a = new Float32Array(nW * n); for (let i = 0; i < nW; i++) for (let q = 0; q < n; q++) a[i * n + q] = W[i * 20 + at + q] * (k.length ? k[q] : k); G.setAttribute(name, new THREE.InstancedBufferAttribute(a, n)); yield; } }
    const R = { uFlow: v1(0), uGrow: v1(1) }, red = new THREE.Mesh(G, FX.shader(set, 'lv-red', nigh(REDV), REDF, {}, Object.assign({}, R, U, o.ride && o.ride.uniforms))); red.frustumCulled = false; red.visible = false; red.name = 'lv red'; red.renderOrder = -2; L.g.add(red); yield;
    const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, m4 = new THREE.Matrix4(); set.prime = [...all.map(e => e.geometry), G];
    return Object.assign(set, { all, anchors: {}, labels: [], U,
      // (its finest picture, for the skin of the cell that opens: src/wings/liver.js)
      skin: { map: C[LAST], basis: L3[LAST], w: P[LAST].w },
      update(S, t) {
        L.put(S); const a = S.cut_in === undefined ? 1 : S.cut_in; L.g.visible = a > 0; if (a <= 0) return; const unit = Math.pow(10, L.lw + 6) / (S.cut_wide || 1);
        // (it opens in the liver's skin from the middle outwards; its own skin gives way to that softly, two centimetres off)
        U.uSee.value.set(a < 1 ? 400 + 23000 * a : 23000, a < 1 ? 1200 + 7000 * a : 8200, 0, 0); if (unit < 5000) U.uSee.value.set(1e9, 1, 0, 0);
        { const own = S.cut_own || 0; U.uOwn.value.z = own ? M.own[2] * .975 : 0; U.uOwn.value.w = own ? M.own[3] * .975 : 0; }
        let k = 0; while (k < LAST && P[k + 1].w > unit * 1.15) k++;   // (the finest that is wide enough)
        const mix = k ? sm(1.15, 1.75, P[k].w / unit) : 1;
        all.forEach((e, i) => { e.visible = i <= k && i >= k - 2; if (!e.visible) return; const u = e.material.uniforms; u.uK.value.z = i === k ? 1 - (1 - mix) * (k ? 1 : 0) : 1; u.uLv.value.x = i < k ? 1 : 0; u.uLv.value.y = i === k && k && unit >= 5000 ? 1 : 0; e.geometry.setIndex(i === k || (i === k - 1 && mix < 1) ? full : half); });
        const near = k >= LAST - 1 ? (k === LAST - 1 ? mix : 1) : 0; red.visible = near > .02; R.uGrow.value = near; { const T = (t === undefined ? K.U.uTime.value : t) / 1.9; R.uFlow.value = T - Math.floor(T); }
        L.g.updateMatrixWorld(true); m4.copy(set.group.matrixWorld).invert().multiply(L.g.matrixWorld); U.uTurn.value.setFromMatrix4(m4); { const t = U.uTurn.value.elements, s = Math.hypot(t[0], t[1], t[2]) || 1; for (let i = 0; i < 9; i++) t[i] /= s; }
      },
    });
  }
  return { prep() { F = F || open(); if (F.error) throw F.error; return F.ready; }, bits };
})();
