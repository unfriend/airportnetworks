// Tissue cut open, as plates one inside the other: what the liver's cut (lv_cut.js) and the nose's (ns_cut.js) are drawn with. A file of helpers, not a set. Each plate is a net of corners that lies as the
// cut lies (its heights along the way your eyes look at it), with a picture of its colour and light and one of the way its skin faces (models/lv_cut.py, packed). Of a stack of them some are on show: the
// finest that fits the view, the one or two round it; the finer comes in over the coarser, whose picture it was drawn from. The wet gleam alone is worked out live.
//   PLATES.file(name, say)     { prep(ms), F }: data/<name>.bin, fetched and opened by itself; F: its numbers (meta, arr(name)) and pictures; say: what to call it where it cannot be read
//   PLATES.bits(K, set, L, F, o)   in pieces: { all, U, C, N, L3, update(unit, a) }. o: { name, ride: { uniforms, depth }, stacks: [[first, last, how many round it, 1 = never with all its corners], ..], clear: [..] (the plates that open softly), haze, mask: how little gleam says that a place is not this stack's, wall: true, a far wall of nothing but haze behind them, calm: how wide one row of a fine pattern is, micrometres: it sinks into its mean where it is too fine to stand still }; a stack's fifth number: closer than so many micrometres a view unit it is not drawn
//   update(unit, glint)        unit: micrometres a view unit; glint: how strongly the lamp shines back, 0 to 1
const PLATES = (() => {
  const TYPE = { u8: Uint8Array, s16: Int16Array, i16: Int16Array, u16: Uint16Array };
  function open(file, say) {
    const f = { ready: false, error: null, pics: {} }, ask = () => fetch(HOST.pkgUrl('inside', 'data/' + file + '.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); });
    ask().catch(ask).then(b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }).then(ab => {
      const d = new DataView(ab), n = d.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))), base = Math.ceil((8 + n) / 4) * 4; f.meta = H.meta; f.arr = k => { const [o, len, t] = H.arrays[k]; return new TYPE[t](ab, base + o, len); };
      return Promise.all(Object.entries(H.images).map(([k, [o, len, mime]]) => createImageBitmap(new Blob([new Uint8Array(ab, base + o, len)], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { f.pics[k] = b; })));
    }).then(() => { f.ready = true; }).catch(e => { f.error = new Error(`${say} could not be read: ${e.message}`); });
    return f;
  }
  const VERT = `
uniform highp mat3 uBk, uBp, uBc; uniform highp vec4 uK; uniform highp vec2 uHi; uniform highp float uWc; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV, vT;
FX_HEAD
void main() {
highp vec3 q = vec3((position.x - 0.5) * uK.x, (0.5 - position.y) * uK.x, uHi.x + uHi.y * position.z), T = uBk * q; vUv = position.xy; vT = T;
highp vec3 b = T * uBp; vUp = vec2(b.x / uK.y + 0.5, 0.5 - b.y / uK.y); b = T * uBc; vUc = vec2(b.x, b.y) / uWc;
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P;
vec4 c1 = fxClip(P); CUT_NIGH gl_Position = c1;
}
`;
  const FRAG = `
uniform sampler2D uCk, uCp, uNk, uNp; uniform highp mat3 uBk, uBp, uTurn; uniform highp vec4 uK, uLv, uSee, uOwn; uniform vec4 uHaze; uniform highp vec3 uCalm; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV, vT;
FX_HEAD
// (a pattern too fine to stand still sinks into its own mean: the smaller copy l of the picture, k of it; what differs much from that mean, a vessel or its white sleeve, keeps its edge)
vec3 soft(sampler2D s, highp vec2 uv, vec3 a, float l, float k) { vec3 m = textureLod(s, uv, l).rgb; return mix(a, m, k * (1.0 - smoothstep(0.17, 0.32, distance(a, m)))); }
vec3 nor(vec3 t) { vec2 n = t.xy * 2.0 - 1.0; return vec3(n, sqrt(max(1.0 - dot(n, n), 0.03))); }
void main() {
if (uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.465) discard;   // (there lies the finer one)
vec2 u = abs(vUv - 0.5) * 2.0; if (uLv.y > 0.5 && max(u.x, u.y) > 0.93) discard;
if (uOwn.z > 0.0) { highp vec2 o = (vT.xz - uOwn.xy) / uOwn.zw; o *= o; if (dot(o, o) < 1.0) discard; }   // (our own cell, once that opens: it is the cell's own set's by then)
float e = max(u.x, u.y) + 0.018 * sin(vUv.x * 61.0 + 2.0 * sin(vUv.y * 37.0)) * sin(vUv.y * 53.0), w = (1.0 - smoothstep(0.84, 0.975, e)) * uK.z;
highp float d = length(vV); vec3 V = vV / d; float calm = 0.0; if (uCalm.z > 0.0) calm = 0.85 * (1.0 - smoothstep(4.0, 10.0, uCalm.z / d * max(0.2, abs(dot(V, normalize(uTurn * uBk[2]))))));   // (how many points one row takes up there, by where it lies: the eye's own sharpness, foveated, says nothing of it)
vec3 c = vec3(0.0), n = vec3(0.0); float g = 0.0;
if (w > 0.002) { vec3 a = texture2D(uCk, vUv).rgb, t = texture2D(uNk, vUv).rgb; if (calm > 0.01 && uCalm.x > 0.0) { a = soft(uCk, vUv, a, uCalm.x, calm); t = mix(t, textureLod(uNk, vUv, uCalm.x).rgb, calm); } c = a * w; n = (uBk * nor(t)) * w; g = t.b * w; }
if (w < 0.998) { vec3 a = texture2D(uCp, vUp).rgb, t = texture2D(uNp, vUp).rgb; if (calm > 0.01 && uCalm.y > 0.0) { a = soft(uCp, vUp, a, uCalm.y, calm); t = mix(t, textureLod(uNp, vUp, uCalm.y).rgb, calm); } c += a * (1.0 - w); n += (uBp * nor(t)) * (1.0 - w); g += t.b * (1.0 - w); }
CUT_MASK   // (not ours: another stack has it)
vec3 N = normalize(uTurn * n); c *= c * 1.55;
float nv = clamp(dot(N, V), 0.0, 1.0), f = 0.03 + 0.5 * exp2(-9.28 * nv); vec3 H = normalize(uKey + V), R = 2.0 * dot(N, V) * N - V; float s = clamp(dot(N, H), 0.0, 1.0), wet = g * g;
// (wet: the lamp's glint, sharp in a broader sheen, and what lies about, warm and dark, a little brighter where the opening is)
vec3 sh = uKeyC * (wet * uLv.w * (pow(s, 180.0) * 0.55 + pow(s, 24.0) * 0.06)) + vec3(0.34, 0.25, 0.22) * (f * wet * (0.25 + 0.75 * smoothstep(-0.1, 0.9, R.y)));
c = c * (1.0 - 0.2 * wet) + sh * min(1.0, 0.15 + 2.6 * max(c.r, c.g));
float x = max(d - uHaze.w, 0.0), far = 1.0 - exp2(-x * x * 0.020); c = mix(c, uHaze.rgb, far);
gl_FragColor = vec4(fxFin(c * uGain.w), uA * smoothstep(uSee.x, uSee.x - uSee.y, length((uSee.w > 0.5 ? vT.xy : vT.xz) - vec2(0.0, uSee.z)) * (1.0 + 0.05 * sin(vT.x * 0.0007 + 2.0 * sin(vT.z * 0.0005)))));
}
`;
  const nigh = (t, o) => t.replace('CUT_NIGH', o.ride ? o.ride.depth : '').replace('FX_HEAD', () => 'FX_HEAD\n' + (o.ride ? 'uniform highp float uNigh;' : '')), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function* bits(K, set, L, F, o) {
    const { THREE } = K, M = F.meta, P = M.plates, NN = M.net, v1 = v => ({ value: v }), D = Math.PI / 180, stacks = o.stacks || [[0, P.length - 1, 3]], clear = new Set(o.clear || [0, 1]);
    const tex = k => { const t = new THREE.Texture(F.pics[k]); t.flipY = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.name = o.name + '/' + k; if (set.own) set.own(t); return t; };
    // (which corners make the net: all of them, every second one, every fourth)
    const net = step => { const m = (NN - 1) / step, I = new Uint32Array(m * m * 6); let i = 0; for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const a = (y * NN + x) * step, b = a + step, c = a + NN * step, d = c + step; I[i++] = a; I[i++] = c; I[i++] = b; I[i++] = b; I[i++] = c; I[i++] = d; } return new THREE.BufferAttribute(I, 1); };
    const full = net(1); yield; const half = net(2); yield; const wide = net(4); yield; const L3 = P.map(p => { const e = p.tilt * D, c = Math.cos(e), s = Math.sin(e); return new THREE.Matrix3().set(1, 0, 0, 0, c, s, 0, -s, c); }), U = { uTurn: v1(new THREE.Matrix3()), uHaze: v1(new THREE.Vector4(...(o.haze || [.034, .0085, .0065, 3.3]))), uSee: v1(new THREE.Vector4(4e6, 1e6, 0, 0)), uOwn: v1(new THREE.Vector4(0, 0, 0, 0)) };
    const C = [], N = []; for (const p of P) { C.push(tex('c' + p.k)); yield; N.push(tex('n' + p.k)); yield; }
    const lod = i => (o.calm ? Math.max(0, Math.log2(1.4 * o.calm * C[i].image.width / P[i].w)) : 0);   // (which smaller copy holds the mean of one row and its neighbour)
    const all = []; for (const [first, last] of stacks) for (let i = first; i <= last; i++) {
      const p = P[i], j = Math.max(i - 1, first), kid = Math.min(i + 1, last), g = new THREE.BufferGeometry(), h = F.arr('h' + p.k), pos = new Uint16Array(NN * NN * 4); yield;
      // (the heights are kept as steps from corner to corner: next to nothing where the cut is even)
      for (let y = 0, j = 0; y < NN; y++) { let run = 0; for (let x = 0; x < NN; x++, j++) { run = (run + h[j]) & 65535; const up = y ? pos[4 * (j - NN) + 2] : 0, v = (run + up) & 65535; pos[4 * j] = Math.round(65535 * x / (NN - 1)); pos[4 * j + 1] = Math.round(65535 * y / (NN - 1)); pos[4 * j + 2] = v; } } yield;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 4, true)); g.setIndex(i & 1 ? half : full); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
      const u = Object.assign({ uCk: v1(C[i]), uNk: v1(N[i]), uCp: v1(C[j]), uNp: v1(N[j]), uBk: v1(L3[i]), uBp: v1(L3[j]), uBc: v1(L3[kid]), uWc: v1(P[kid].w), uK: v1(new THREE.Vector4(p.w, P[j].w, 1, 0)), uHi: v1(new THREE.Vector2(p.lo, p.hi - p.lo)), uLv: v1(new THREE.Vector4(0, 0, 0, 1)), uCalm: v1(new THREE.Vector3(lod(i), lod(j), 0)) }, U, o.ride && o.ride.uniforms);
      const m = FX.shader(set, 'cut', nigh(VERT, o), FRAG.replace('CUT_MASK', o.mask ? `if (g < ${o.mask.toFixed(2)}) discard;` : ''), {}, u); m.side = THREE.DoubleSide; m.blending = THREE.NormalBlending; m.transparent = clear.has(i); m.depthWrite = true;
      const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.visible = false; e.name = o.name + ' ' + p.k; e.renderOrder = clear.has(i) ? 1 - i * .1 : -i * .1; L.g.add(e); all[i] = e; yield;
    }
    // (what stands behind all of it: one square in the plates' own shader, so far off that it is haze alone)
    let wall = null; if (o.wall) {
      const t = new THREE.DataTexture(new Uint8Array([90, 60, 55, 255]), 1, 1), q = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); for (const e of [t, q]) { e.needsUpdate = true; if (set.own) set.own(e); } const g = new THREE.BufferGeometry(), I3 = new THREE.Matrix3(); g.setAttribute('position', new THREE.BufferAttribute(new Uint16Array([0, 0, 0, 0, 65535, 0, 0, 0, 0, 65535, 0, 0, 65535, 65535, 0, 0]), 4, true)); g.setIndex([0, 2, 1, 1, 2, 3]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
      const u = Object.assign({ uCk: v1(t), uNk: v1(q), uCp: v1(t), uNp: v1(q), uBk: v1(I3), uBp: v1(I3), uBc: v1(I3), uWc: v1(1), uK: v1(new THREE.Vector4(1, 1, 1, 0)), uHi: v1(new THREE.Vector2(0, 0)), uLv: v1(new THREE.Vector4(0, 0, 0, 0)), uCalm: v1(new THREE.Vector3(0, 0, 0)) }, U, o.ride && o.ride.uniforms), m = FX.shader(set, 'cut', nigh(VERT, o), FRAG.replace('CUT_MASK', o.mask ? `if (g < ${o.mask.toFixed(2)}) discard;` : ''), {}, u); m.side = THREE.DoubleSide; m.blending = THREE.NormalBlending; m.transparent = false; m.depthWrite = true;
      wall = new THREE.Mesh(g, m); wall.frustumCulled = false; wall.visible = false; wall.name = o.name + ' wall'; wall.renderOrder = 6; L.g.add(wall); yield;
    }
    const m4 = new THREE.Matrix4(), on = []; let at = 0, mixed = 1;
    return { all, U, C, N, L3, on,
      wall, update(unit, glint = 1) {
        if (wall) { const w = wall.material.uniforms; w.uK.value.x = 300 * unit; w.uHi.value.x = -26 * unit; }
        for (const [first, last, round, calm, least] of stacks) {
          let k = first; while (k < last && P[k + 1].w > unit * 1.15) k++;   // (the finest that is wide enough)
          const mix = k > first ? sm(1.15, 1.75, P[k].w / unit) : 1; if (first === 0) { at = k; mixed = mix; }
          for (let i = first; i <= last; i++) { const e = all[i]; e.visible = i <= k && i >= k - round && !(unit < least); if (!e.visible) continue; const u = e.material.uniforms; u.uLv.value.w = glint; if (o.calm) u.uCalm.value.z = 1092 * o.calm / unit; u.uK.value.z = i === k ? mix : 1; u.uLv.value.x = i < k ? 1 : 0; u.uLv.value.y = i === k && k > first && clear.has(i) && unit >= 5000 ? 1 : 0; e.geometry.setIndex(calm ? half : i === k || (i === k - 1 && mix < 1) ? full : i < k - 2 ? wide : half); }
        }
        L.g.updateMatrixWorld(true); m4.copy(set.group.matrixWorld).invert().multiply(L.g.matrixWorld); U.uTurn.value.setFromMatrix4(m4); { const t = U.uTurn.value.elements, s = Math.hypot(t[0], t[1], t[2]) || 1; for (let i = 0; i < 9; i++) t[i] /= s; }
        return [at, mixed];
      },
    };
  }
  return { bits, nigh, sm, file: (name, say) => { let F = null; return { get F() { return F; }, prep() { F = F || open(name, say); if (F.error) throw F.error; return F.ready; } }; } };
})();
