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
uniform highp mat3 uBk, uBp; uniform highp vec4 uK; uniform highp vec2 uHi; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV; uniform highp mat3 uBc; uniform highp float uWc;
FX_HEAD
void main() {
highp vec3 q = vec3((position.x - 0.5) * uK.x, (0.5 - position.y) * uK.x, uHi.x + uHi.y * position.z), T = uBk * q; vUv = position.xy;
highp vec3 b = T * uBp; vUp = vec2(b.x / uK.y + 0.5, 0.5 - b.y / uK.y); b = T * uBc; vUc = vec2(b.x, b.y) / uWc;
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P;
vec4 c1 = fxClip(P); LV_NIGH gl_Position = c1;
}
`;
  const FRAG = `
uniform sampler2D uCk, uCp, uNk, uNp; uniform highp mat3 uBk, uBp, uTurn; uniform highp vec4 uK, uLv; uniform highp float uWc; uniform vec4 uHaze; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV;
FX_HEAD
vec3 nor(vec3 t) { vec2 n = t.xy * 2.0 - 1.0; return vec3(n, sqrt(max(1.0 - dot(n, n), 0.03))); }
void main() {
if (uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.465) discard;
vec2 u = abs(vUv - 0.5) * 2.0; float e = max(u.x, u.y) + 0.018 * sin(vUv.x * 61.0 + 2.0 * sin(vUv.y * 37.0)) * sin(vUv.y * 53.0), w = (1.0 - smoothstep(0.84, 0.975, e)) * uK.z;
vec3 c = vec3(0.0), n = vec3(0.0); float g = 0.0;
if (w > 0.002) { vec3 a = texture2D(uCk, vUv).rgb, t = texture2D(uNk, vUv).rgb; c = a * w; n = (uBk * nor(t)) * w; g = t.b * w; }
if (w < 0.998) { vec3 a = texture2D(uCp, vUp).rgb, t = texture2D(uNp, vUp).rgb; c += a * (1.0 - w); n += (uBp * nor(t)) * (1.0 - w); g += t.b * (1.0 - w); }
highp float d = length(vV); vec3 V = vV / d, N = normalize(uTurn * n); c *= c; c *= c.r > 0.0 ? 1.55 : 1.0;
float nv = clamp(dot(N, V), 0.0, 1.0), f = 0.035 + 0.965 * exp2(-9.28 * nv) * 0.55; vec3 R = 2.0 * dot(N, V) * N - V, H = normalize(uKey + V); float s = clamp(dot(N, H), 0.0, 1.0), wet = g * g;
vec3 sh = textureLod(uEnv, R, 5.0 * uLv.z).rgb * (f * wet * uLv.y) + uKeyC * (wet * uLv.w * (pow(s, 220.0) * 1.1 + pow(s, 38.0) * 0.10));
c = c * (1.0 - 0.25 * wet) + sh * min(1.0, 0.25 + 2.2 * max(c.r, c.g));
float far = exp2(-max(d - uHaze.w, 0.0) * max(d - uHaze.w, 0.0) * 0.012); c = mix(uHaze.rgb, c, far);
gl_FragColor = vec4(fxFin(c * uGain.w), uA * LV_IN);
}
`;
  function* bits(K, o) {
    const set = K.newSet('lv_cut'), L = o.TRIP.level(set, o.world), M = F.meta, P = M.plates, NN = M.net, v1 = v => ({ value: v }), D = Math.PI / 180;
    const tex = k => { const t = new THREE.Texture(F.pics[k]); t.flipY = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.name = 'lv_cut/' + k; if (set.own) set.own(t); return t; };
    // (which corners make the net: all of them, and every second one)
    const net = step => { const m = (NN - 1) / step, I = new Uint32Array(m * m * 6); let i = 0; for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const a = (y * NN + x) * step, b = a + step, c = a + NN * step, d = c + step; I[i++] = a; I[i++] = c; I[i++] = b; I[i++] = b; I[i++] = c; I[i++] = d; } return new THREE.BufferAttribute(I, 1); };
    const full = net(1); yield; const half = net(2); yield; const mats = [], L3 = P.map(p => { const e = p.tilt * D, c = Math.cos(e), s = Math.sin(e); return new THREE.Matrix3().set(1, 0, 0, 0, c, s, 0, -s, c); }), U = { uTurn: v1(new THREE.Matrix3()), uHaze: v1(new THREE.Vector4(.045, .008, .007, 3.4)) };
    const C = [], N = []; for (const p of P) { C.push(tex('c' + p.k)); yield; N.push(tex('n' + p.k)); yield; }
    const IN = v1(1), all = []; for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[Math.max(i - 1, 0)], g = new THREE.BufferGeometry(), h = F.arr('h' + p.k), pos = new Uint16Array(NN * NN * 4); yield;
      // (the heights are kept as steps from corner to corner: next to nothing where the cut is even)
      for (let y = 0, j = 0; y < NN; y++) { let run = 0; for (let x = 0; x < NN; x++, j++) { run = (run + h[j]) & 65535; const up = y ? pos[4 * (j - NN) + 2] : 0, v = (run + up) & 65535; pos[4 * j] = Math.round(65535 * x / (NN - 1)); pos[4 * j + 1] = Math.round(65535 * y / (NN - 1)); pos[4 * j + 2] = v; } } yield;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 4, true)); g.setIndex(full); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
      const u = Object.assign({ uCk: v1(C[i]), uNk: v1(N[i]), uCp: v1(C[Math.max(i - 1, 0)]), uNp: v1(N[Math.max(i - 1, 0)]), uBk: v1(L3[i]), uBp: v1(L3[Math.max(i - 1, 0)]), uBc: v1(L3[Math.min(i + 1, P.length - 1)]), uWc: v1((P[i + 1] || p).w), uK: v1(new THREE.Vector4(p.w, q.w, i ? 1 : 1, 0)), uHi: v1(new THREE.Vector2(p.lo, p.hi - p.lo)), uLv: v1(new THREE.Vector4(0, 1, .22, 1)), uIn: IN }, U, o.ride && o.ride.uniforms);
      const m = FX.shader(set, 'lv-cut', VERT.replace('LV_NIGH', o.ride ? o.ride.depth : '').replace('FX_HEAD', () => 'FX_HEAD\n' + (o.ride ? 'uniform highp float uNigh;' : '')), FRAG.replace('LV_IN', 'uIn').replace('uniform vec4 uHaze;', 'uniform vec4 uHaze; uniform float uIn;'), {}, u); m.side = THREE.DoubleSide; m.blending = THREE.NoBlending;
      const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.visible = false; e.name = 'lv ' + p.k; e.renderOrder = 2 - i * .1; L.g.add(e); all.push(e); mats.push(m); yield;
    }
    const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), m4 = new THREE.Matrix4(); set.prime = all.map(e => e.geometry);
    return Object.assign(set, { all, anchors: {}, labels: [],
      update(S) {
        L.put(S); const a = S.cut_in === undefined ? 1 : S.cut_in; L.g.visible = a > 0; if (a <= 0) return; const unit = Math.pow(10, L.lw + 6) / (S.cut_wide || 1); IN.value = a;
        let k = 0; while (k < P.length - 1 && P[k + 1].w > unit * 1.15) k++;   // (the finest that is wide enough)
        const mix = k ? sm((P[k].w / unit - 1.15) / .6) : 1;
        all.forEach((e, i) => {
          e.visible = i <= k && i >= k - 2; if (!e.visible) return; const u = e.material.uniforms; u.uK.value.z = i === k ? mix : 1; u.uLv.value.x = i < k ? 1 : 0; e.geometry.setIndex(i === k || (i === k - 1 && mix < 1) ? full : half);
          const see = a < 1; if (e.material.transparent !== see) { e.material.transparent = see; e.material.blending = see ? THREE.NormalBlending : THREE.NoBlending; e.material.depthFunc = see ? THREE.AlwaysDepth : THREE.LessEqualDepth; e.material.needsUpdate = false; }
        });
        L.g.updateMatrixWorld(true); m4.copy(set.group.matrixWorld).invert().multiply(L.g.matrixWorld); U.uTurn.value.setFromMatrix4(m4); { const t = U.uTurn.value.elements, s = Math.hypot(t[0], t[1], t[2]) || 1; for (let i = 0; i < 9; i++) t[i] /= s; }
      },
    });
  }
  return { prep() { F = F || open(); if (F.error) throw F.error; return F.ready; }, bits };
})();
