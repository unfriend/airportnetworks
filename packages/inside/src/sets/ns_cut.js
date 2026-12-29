// The two lower folds of the nose cut across, from the whole scrolls with the bone curled up in them down to the cells of their lining: one unbroken cut, in plates one inside the other (plates.js; models/ns_cut.py:
// how they were made; notes/ns_cut.md: what they follow). A set of the nose's wing (src/wings/nose.mjs), in the frame of the flu story's lawn: micrometres, 0 the skin of its own cell, y out of the lining,
// z towards who looks. That story's hairs beat on it; its cut head stands round it and turns until the cut faces us; its folds' rear ends are drawn off (NOSEHEAD); its cell opens among ours.
// That story's cut head on our way (the wing's edits call this from its own set, sets/head.js). As one comes near it turns by 50 degrees about the place we go to, so that one looks at the folds from the throat's side; then the
// short rear ends of the lower and the middle fold, all that lies before one plane across them and stands out from the side wall, are drawn off backwards as one piece and melt: what is left is their section, ours.
//   turn(L)      after L.put: the turn, the piece's way
//   ready        our plates are there (set by our own set): before that nothing of it is taken away;  fold(): in pieces, which corners of its walls stand out from the side wall (WALL: that wall without its folds, hundredths of a centimetre
//                from the place, a number every 2 mm along the head and up; written by models/ns_cut.py's field, thinned out)
const NOSEHEAD = (() => {
  const AT = [-2.4714, 1.1473284, -1.0532], T = -50 * Math.PI / 180, C = Math.cos(T), Z = Math.sin(T), ALONG = [C, 0, Z], OUT = [-Z, 0, C], TOP = 1.55, WALL = [31,17,[-7,-9,-12,-15,-18,-22,-27,-31,-33,-33,-32,-30,-30,-30,-31,-34,-36,-37,-35,-33,-29,-23,-13,0,11,14,13,6,2,-1,-3,-15,-16,-19,-21,-23,-26,-29,-31,-33,-33,-32,-31,-31,-31,-32,-34,-36,-36,-34,-32,-30,-26,-21,-14,-6,0,0,-4,-6,-7,-8,-19,-20,-21,-24,-26,-28,-30,-31,-33,-33,-32,-31,-31,-31,-32,-33,-33,-32,-31,-29,-28,-27,-25,-23,-22,-21,-20,-22,-23,-23,-23,-21,-21,-22,-25,-28,-29,-31,-32,-33,-33,-32,-32,-32,-32,-32,-33,-32,-31,-30,-28,-27,-27,-27,-27,-30,-33,-34,-35,-34,-33,-33,-21,-21,-23,-27,-30,-32,-34,-35,-35,-35,-34,-34,-34,-34,-34,-34,-33,-31,-30,-28,-27,-27,-27,-27,-33,-39,-44,-52,-42,-35,-34,-22,-22,-25,-29,-33,-35,-37,-37,-37,-37,-37,-36,-36,-36,-35,-34,-32,-30,-29,-27,-27,-26,-26,-27,-33,-41,-56,-85,-74,-46,-39,-19,-20,-24,-29,-33,-36,-38,-38,-38,-38,-37,-37,-36,-36,-35,-33,-31,-29,-28,-27,-27,-26,-26,-27,-33,-39,-56,-95,-101,-81,-70,-12,-14,-18,-24,-29,-32,-34,-35,-35,-35,-35,-36,-36,-35,-34,-32,-31,-29,-28,-28,-27,-27,-27,-28,-33,-36,-46,-80,-99,-91,-84,-11,-11,-14,-18,-23,-27,-29,-31,-32,-33,-34,-35,-36,-35,-34,-33,-32,-31,-29,-29,-28,-28,-28,-29,-33,-34,-35,-46,-62,-53,-44,-11,-11,-14,-18,-22,-26,-28,-30,-32,-33,-34,-35,-36,-36,-35,-34,-33,-32,-31,-30,-28,-28,-28,-28,-31,-31,-28,-27,-28,-28,-28,-11,-12,-15,-19,-23,-26,-29,-30,-32,-33,-35,-36,-36,-37,-36,-35,-34,-32,-30,-28,-26,-25,-25,-26,-29,-28,-25,-24,-25,-26,-27,-9,-10,-14,-18,-22,-26,-28,-30,-31,-33,-34,-35,-36,-36,-35,-34,-32,-30,-26,-20,-19,-20,-20,-21,-24,-24,-23,-23,-23,-25,-27,-4,-6,-10,-15,-18,-22,-25,-27,-29,-31,-32,-33,-33,-33,-32,-31,-27,-20,-13,-11,-13,-15,-15,-16,-18,-19,-19,-19,-20,-22,-22,2,0,-5,-10,-13,-17,-20,-23,-26,-28,-29,-29,-29,-29,-28,-23,-14,-9,-7,-7,-9,-10,-10,-10,-11,-11,-11,-12,-12,-13,-12,8,6,2,-3,-7,-11,-15,-19,-22,-23,-24,-24,-24,-22,-17,-9,-6,-6,-6,-5,-3,-1,1,1,1,1,2,2,0,1,3,15,14,10,4,-1,-5,-9,-13,-16,-18,-18,-19,-17,-12,-5,-4,-4,-5,-2,4,10,14,15,15,15,16,17,18,19,23,26,23,22,21,15,7,2,-2,-5,-8,-10,-11,-12,-8,-1,0,-2,-3,0,9,21,24,24,22,20,19,20,21,24,31,37,38]];
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), g3 = a => `vec3(${a.map(e => e.toFixed(6)).join(', ')})`;
  const wall = (x, y) => { const [nx, ny, W] = WALL, a = Math.min(nx - 1.001, Math.max(0, (x + 3) * 5)), b = Math.min(ny - 1.001, Math.max(0, (y + 1.4) * 5)), i = a | 0, j = b | 0, e = a - i, f = b - j, k = j * nx + i; return .01 * ((W[k] * (1 - e) + W[k + 1] * e) * (1 - f) + (W[k + nx] * (1 - e) + W[k + nx + 1] * e) * f); };
  const H = { WHOLE: 2.12, ready: false, piece: null, bite: { value: new THREE.Vector2(0, 0) }, other: { value: new THREE.Vector2(1, 0) }, share: { value: 1 }, 
    // (the words of its shader: stay where fxCov is 1; its cut is clean, a share of the pixel's samples)
    HEAD: `if (uBite.x != 0.0) { vec3 q = vCm - ${g3(AT)}; float ahead = dot(q, ${g3(OUT)}), on = min(ahead, vFold - 0.002); fxCov *= fxEdge(on * uBite.x); }`,
    // (a second mesh of the same corners, whose triangles are named once ours are ready)
    rear(g) { const r = new THREE.BufferGeometry(); for (const k in g.attributes) r.setAttribute(k, g.attributes[k]); r.setIndex(new THREE.BufferAttribute(new g.index.array.constructor(3), 1)); r.userData = g.userData; r.boundingSphere = g.boundingSphere; H.from = g; H.to = r; H.job = null; H.done = false; return r; },
    * fold() {
      const g = H.from, B = g.userData.box, P = g.attributes.position, a = P.array, st = P.data ? P.data.stride : P.itemSize, n = P.count, F = new Float32Array(n), A = new Uint8Array(n), k = P.normalized ? 1 / (a instanceof Uint16Array ? 65535 : 1) : 1, I = g.index.array, J = [];
      for (let i = 0; i < n; i++) {
        const x = a[st * i] * k * B[1][0] + B[0][0] - AT[0], y = a[st * i + 1] * k * B[1][1] + B[0][1] - AT[1], z = a[st * i + 2] * k * B[1][2] + B[0][2] - AT[2], near = Math.abs(x) < 4 && Math.abs(y) < 4;
        F[i] = near ? Math.min(z - wall(x, y) - .05, y + 1.33, TOP - .9 * Math.max(x * ALONG[0] + z * ALONG[2] - .6, 0) - .74 * Math.max(x * OUT[0] + z * OUT[2], 0) - y, 1.7 - x) : -1; A[i] = F[i] > 0 && x * OUT[0] + z * OUT[2] > 0 ? 1 : 0; if (i % 6000 === 5999) yield;
      }
      yield; for (let i = 0; i < I.length; i += 3) { if (A[I[i]] | A[I[i + 1]] | A[I[i + 2]]) J.push(I[i], I[i + 1], I[i + 2]); if (i % 60000 === 59997) yield; }
      const f = new THREE.BufferAttribute(F, 1); g.setAttribute('aFold', f); H.to.setAttribute('aFold', f); H.to.setIndex(new THREE.BufferAttribute(new I.constructor(J), 1));
    },
    turn(L) {
      if (H.from && !H.done) { H.job = H.job || H.fold(); H.done = H.job.next().done; }   // (a piece of it a frame)
      const lw = L.lw, a = T * sm(1.36, 1.68, -lw), e = H.ready && H.done ? sm(1.50, 1.82, -lw) : 0, g = L.g;
      v.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position); g.quaternion.multiply(q.setFromAxisAngle(Y, a)); w.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion); g.position.copy(v).sub(w);
      H.bite.value.set(e > 0 ? -1 : 0, lw > -H.WHOLE ? 0 : -.02 + .09 * sm(H.WHOLE + .01, 2.19, -lw));   // (y: so much further off, along the line one looks, that story's own walls count: ours come through them bit by bit, and then lie over them)
      const p = H.piece; if (p) { H.share.value = 1 - sm(.42, .98, e); p.visible = e > 0 && H.share.value > .003; p.position.set(3.2 * e, -.3 * e, .3 * e); p.updateMatrix(); }
    } };
  return H;
})();
const NOSECUT = { FILE: PLATES.file('ns_cut', "the nose's cut"), OURS: 0, FAR: { value: 1e6 }, ours: w => { const x = (46 - w) / 34.5; return x <= 0 ? .01 : x > .995 ? 1e6 : 40 * x * x / (1 - x); }, MOOD: { top: '#3a1a16', low: '#200d0b', pool: '#8f4d42', size: 1.25, up: .30 } };   // (OURS: how far behind the cut that story's lawn stands in the place of ours, um; ours: at so many um a view unit: from the cut's edge back to the horizon; FAR: its ground goes no further than this while ours lies behind it, or it stood out at the horizon in its own haze)
// The lawn of hairs before that story's own come, a third of a millimetre to a twentieth a view unit: on every cell that bears hairs (models/ns_cut.py, tufts: a square of 256 um that repeats, as that story's cells do) a tuft of
// flat blades, solid ones, a triangle or three each, bent by that story's own table of the stroke, at that story's own moment (swell, word for word its own): so its hairs go on where these leave off. What throws light back is
// worked out at the corners alone. Three nets: all of it far off (every second cell, one broad blade), two blades a cell in the first row, and from close to five fine ones on the first rows of cells.
//   BEAT   that story's table (its own set writes it here);  make(set, L, F, give, flat)   in pieces: { meshes, update(unit), GROWN }
const NOSELAWN = {
  BEAT: { value: null }, CELLS: { value: null },   // (CELLS: its picture of the cells, which are full of slime and how far each place is from a border)
  SWELL: `vec2 swell(highp vec2 p) {
float a = 0.55 * sin(p.x * 0.0231 + 1.7 * sin(p.y * 0.0173) + 0.6) + 0.35 * sin(p.y * 0.031 + 1.3 * sin(p.x * 0.0137 + 2.0)) + 0.14 * sin(p.x * 0.083 + p.y * 0.057);
float g = 0.5 + 0.5 * sin(p.x * 0.019 - uT * 0.31 + 1.4 * sin(p.y * 0.023 + uT * 0.12));
return vec2(uT * 1.15 + dot(p, vec2(0.0370, 0.0165)) + 0.42 * a, mix(0.66, 1.0, g)); }
`,
  // (close to, that story's hairs and ours in the cut rest each in a bend of the same table: a wave of it runs over the cells, the tip curls over, no two alike. r: its foot; s: how far up; own, tone: its own numbers)
  POSE: `float tall(float own, float tone) { return 0.84 + 0.25 * fract(own * 7.31 + tone * 3.7); }
vec3 posed(highp vec2 r, float s, float own, float tone) {
highp float w = 0.165 + 0.105 * sin(r.x * 0.58 + 1.4 * sin(r.y * 0.61 + 0.5) + 0.35) + 0.050 * sin(r.x * 1.9 - r.y * 1.3 + 2.0) + 0.045 * (own - 0.5) + 0.030 * (tone - 0.5);
vec3 b = textureLod(uBeatT, vec2(w, (max(s, 0.0) * 16.0 + 0.5) / 17.0), 0.0).xyz; float c = s * s * s, k = fract(own * 5.77 + 0.3); b.x = b.x * mix(0.80, 1.0, own) * smoothstep(-0.05, 0.40, s) + c * (0.20 * (k - 0.30)); b.z += -0.05 * s + 0.10 * c * (fract(own * 3.31) - 0.6); b.y -= 0.05 * c * k; return b; }
`,
  LEVEL: 'uniform highp vec2 uFlat; float level(highp float y) { return y > 0.0 ? mix(y, y * uFlat.y / (uFlat.y + y), uFlat.x) : y; }\n',   // (the fold's upper side rises behind our place: as one comes down to the lawn that hill sinks, or it hid the passage)
  VERT: `
attribute vec4 aFoot, aBlade; attribute vec2 iAt; uniform highp sampler2D uBeatT, uGround; uniform highp vec4 uGive; uniform highp vec2 uGrow; uniform vec4 uHaze; uniform vec3 uAir; varying vec4 vC;
FX_HEAD
void main() {
highp vec2 g = iAt + vec2(aFoot.x, -aFoot.y) * 256.0; float s = aBlade.y, r1 = aFoot.z, r2 = aFoot.w; vec2 sw = swell(g); float y0 = level(textureLod(uGround, vec2((g.x + 2048.0) / 64.0 + 0.5, -g.y / 64.0 + 0.5) / vec2(65.0, 33.0), 0.0).r);
float k = uGrow.x * smoothstep(uGrow.y, 0.70 * uGrow.y, -g.y) * smoothstep(1.0, 1.3, length(vec2(g.x * 0.3, g.y)) / uGive.x) * (0.84 + 0.32 * r2);
highp float ph = sw.x + 0.17 * (r1 - 0.5); vec2 lean = vec2(0.16 * cos(r1 * 37.0), 0.11 * sin(r1 * 53.0));
vec3 b = textureLod(uBeatT, vec2(ph, (s * 16.0 + 0.5) / 17.0), 0.0).xyz, b1 = textureLod(uBeatT, vec2(ph, (max(s - 0.34, 0.0) * 16.0 + 0.5) / 17.0), 0.0).xyz, tip = textureLod(uBeatT, vec2(ph, 0.97), 0.0).xyz;
vec3 q = mix(vec3(lean.x, 1.0, lean.y) * s, b + vec3(lean.x, 0.0, lean.y) * 0.45 * s, sw.y), T = s > 0.01 ? normalize(mix(vec3(lean.x, 1.0, lean.y), (b - b1) / min(s, 0.34), sw.y)) : vec3(0.0, 1.0, 0.0);
mat4 M = uSI * modelMatrix; highp vec3 P = (M * vec4(vec3(g.x, y0 - 0.3, g.y) + q * 6.7 * k, 1.0)).xyz, E = fxEye() - P; vec3 Tw = normalize(mat3(M) * T), V = normalize(E), sd = normalize(cross(E, Tw)), H = normalize(uKey + V); float d = length(E), px = fxWide(fxClip(P));
P += sd * ((aBlade.x * 2.0 - 1.0) * (k > 0.01 ? max(aBlade.z * 4.0 * length(M[0].xyz) * min(1.0, 2.0 * k), 0.8 * px) : 0.0));
float up = clamp(q.y * k, 0.0, 1.0), tk = dot(Tw, uKey), th = dot(Tw, H), crest = mix(1.0, 0.44 + 0.72 * smoothstep(0.50, 0.99, tip.y), sw.y), gl = pow(max(1.0 - th * th, 0.0), 40.0);
vec3 c = mix(vec3(0.400, 0.120, 0.080), vec3(1.34, 0.725, 0.505), smoothstep(0.05, 0.95, up)) * (0.80 + 0.40 * r2) * crest * (0.50 + 0.62 * sqrt(max(1.0 - tk * tk, 0.0))) + vec3(1.0, 0.80, 0.64) * (gl * s * s * (0.06 + 0.34 * smoothstep(0.75, 0.99, tip.y) * smoothstep(0.3, 0.9, r2)));
float x = max(d - uHaze.w, 0.0), a = exp2(-x * x * uAir.y); c = mix(mix(uHaze.rgb, vec3(0.130, 0.046, 0.035), uAir.x), c, max(a, uAir.z)); vC = vec4(fxFin(c * uGain.w), 1.0) * mix(1.0, a, uAir.z); gl_Position = fxClip(P);
}
`,
  FRAG: 'varying vec4 vC;\nFX_HEAD\nvoid main() { gl_FragColor = vC; }\n',
  * make(set, L, F, give, flat, U) {
    const cells = F.arr('tufts'), G = F.arr('ground'), n = cells.length / 2, v1 = v => ({ value: v }), h = new Uint16Array(G.length); for (let i = 0; i < h.length; i++) h[i] = THREE.DataUtils.toHalfFloat(G[i] / 10);
    const ground = new THREE.DataTexture(h, 65, 33, THREE.RedFormat, THREE.HalfFloatType); ground.minFilter = ground.magFilter = THREE.LinearFilter; ground.needsUpdate = true; if (set.own) set.own(ground); yield;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, reach = v1(1000), all = [], u16 = x => Math.round(65535 * (x - Math.floor(x)));
    // (per: blades a cell; rows: 1, a triangle; 2, three of them, bent; wide: um; of: every so many a cell; deep: how much of the square, from the cut back)
    const net = function* (name, per, rows, wide, of, deep) {
      const S = rows === 1 ? [[0, 0], [1, 0], [.5, 1]] : [[0, 0], [1, 0], [.08, .5], [.92, .5], [.5, 1]], I0 = rows === 1 ? [0, 1, 2] : [0, 1, 2, 1, 3, 2, 2, 3, 4], foot = [], blade = [], I = []; let m = 0;
      for (let i = 0; i < n; i += of) {
        const x = cells[2 * i] / 65535, y = cells[2 * i + 1] / 65535; if (y > deep) continue; const tone = rnd();
        for (let b = 0; b < per; b++) { const a = 6.283 * (b + rnd()) / per, q = per > 1 ? (1.0 + 1.0 * rnd()) / 256 : 0, X = u16(x + q * Math.cos(a)), Y = u16(y + q * Math.sin(a)), r1 = u16(.999 * (tone + .12 * rnd())), r2 = u16(.999 * rnd()), w = Math.round(255 * wide * (.8 + .4 * rnd()) / 8); for (const [e, s] of S) { foot.push(X, Y, r1, r2); blade.push(Math.round(255 * e), Math.round(255 * s), w, 0); } for (const e of I0) I.push(m + e); m += S.length; }
        if (i % 200 < of) yield;
      }
      const g = new THREE.InstancedBufferGeometry(), at = new THREE.InstancedBufferAttribute(new Float32Array(2 * 40), 2); g.setAttribute('aFoot', new THREE.BufferAttribute(new Uint16Array(foot), 4, true)); g.setAttribute('aBlade', new THREE.BufferAttribute(new Uint8Array(blade), 4, true)); g.setAttribute('iAt', at); g.setIndex(new THREE.BufferAttribute(m > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); yield;
      const grow = v1(new THREE.Vector2(0, 1000)), mat = FX.shader(set, 'hairs', NOSELAWN.VERT, NOSELAWN.FRAG, { head: NOSELAWN.LEVEL + NOSELAWN.SWELL }, { uBeatT: NOSELAWN.BEAT, uGround: v1(ground), uGive: v1(give), uFlat: v1(flat), uGrow: grow, uHaze: U.uHaze, uAir: U.uAir }); mat.side = THREE.DoubleSide; mat.blending = THREE.NoBlending;
      const e = new THREE.Mesh(g, mat); e.frustumCulled = false; e.visible = false; e.name = 'ns_cut hairs ' + name; e.renderOrder = -1; L.g.add(e); all.push(e); yield;
      // (the squares it stands on: row by row from the cut back, as wide as one sees)
      return { e, put(g0, r, rowA, rowB, unit) { e.visible = g0 > .01 && !!NOSELAWN.BEAT.value; grow.value.set(g0, r); if (!e.visible) return; let c = 0; for (let j = rowA; j < rowB && 256 * j < r; j++) { const half = 1.1 * (2.9 * unit + 256 * (j + deep)), K = Math.ceil(half / 256); for (let i = 0; i < 2 * K && c < 40; i++) { const x = 256 * (i & 1 ? -(i + 1) / 2 : i / 2); if (Math.abs(x + 128) - 128 > half) continue; at.array[2 * c] = x; at.array[2 * c++ + 1] = -256 * j; } } g.instanceCount = c; at.needsUpdate = true; } };
    };
    const far = yield* net('far', 1, 1, 4.6, 2, 1), mid = yield* net('mid', 2, 1, 2.7, 1, 1), near = yield* net('near', 5, 2, 1.0, 1, .5), sm = PLATES.sm;
    return { all, update(unit) { const on = unit > 11 ? 1 - sm(250, 410, unit) : 0, r = Math.min(1150, 4.7 * unit), close = 1 - sm(300, 330, unit), fine = 1 - sm(110, 170, unit); far.put(on, r, close > 0 ? 1 : 0, 4, unit); mid.put(on * close * sm(26, 40, unit), r, 0, 1, unit); near.put(on * fine, r, 0, 1, unit); return [on, r]; } };
  },
};
// The cut itself and the lining round it (data/ns_cut.bin; models/ns_cut.py). Two kinds of things, each with one shader that throws no pixel away, so that a headset's chip skips whatever is hidden:
//   the plates   all lie in the cut's own plane, one inside the other: a net of heights (a pool's hollow, a duct's bore) with a picture of its colour and light and one of how it faces and how wet it is. The net ends at the cut's
//                outline, worked out here from how far each of its corners is out of the lining; a coarser one has no triangles where the finer lies. The finer one's picture goes over into the coarser one's towards its rim
//   the lining   one smooth net: both folds behind the cut, the side wall before it, and a patch of rings about our cell; its colour with its light at its corners, over it two pictures that repeat (the net of vessels, the cells)
const NOSEPLATES = {
  AIR: `uniform highp mat3 uTurn; uniform vec4 uHaze; uniform vec3 uAir;   // (uAir: the passage's own dimness for the haze, how thick the haze is, in the wearer's own room: far off all of it thins out into that, no edge anywhere)
// (what all goes over into far off. In the nose it is the passage itself, out of focus: a gap that grows lighter towards the lawn's horizon, the middle fold's belly over it, a nearer one, and from the nostril's side, the left, the day)
vec3 air(vec3 V) {
if (uAir.x < 0.001) return uHaze.rgb;
vec3 l = -(V * uTurn); float a = l.y + 0.12 * l.x + 0.045 * sin(l.x * 3.4 + 0.6), b = l.y - 0.30 * l.x - 0.02 + 0.05 * sin(l.x * 2.3 + 2.4), q = smoothstep(0.42, 0.86, b), r = (a - 0.30) / 0.11, s = l.x + 0.8, t = l.y - 0.10;
vec3 c = mix(vec3(0.210, 0.074, 0.056), vec3(0.086, 0.025, 0.022), smoothstep(0.06, 0.34, a)) + vec3(0.040, 0.013, 0.010) * exp(-r * r);
c = mix(c, vec3(0.044, 0.012, 0.011), q) + vec3(0.115, 0.050, 0.036) * (exp(-2.6 * s * s - 9.0 * t * t) * (1.0 - 0.6 * q));
return mix(uHaze.rgb, c * 0.62 * (0.985 + 0.03 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))))), uAir.x);   // (a grain finer than one sees: no bands)
}
// (wet: the lamp's glint, sharp in a broader sheen, and what lies about, warm and dark, a little brighter where the opening is)
vec3 wetted(vec3 c, vec3 N, vec3 V, float g, float glint) {
float nv = clamp(dot(N, V), 0.0, 1.0), f = 0.03 + 0.5 * exp2(-9.28 * nv), wet = g * g; vec3 H = normalize(uKey + V); float ry = 2.0 * dot(N, V) * N.y - V.y, s = clamp(dot(N, H), 0.0, 1.0);
vec3 sh = uKeyC * (wet * glint * (pow(s, 90.0) * 0.34 + pow(s, 20.0) * 0.07)) + vec3(0.34, 0.25, 0.22) * (f * wet * (0.25 + 0.75 * smoothstep(-0.1, 0.9, ry)));
return c * (1.0 - 0.2 * wet) + sh * min(1.0, 0.15 + 2.6 * max(c.r, c.g)); }
vec4 done(vec3 c, vec3 V, float d, float thick) { float x = max(d - uHaze.w, 0.0), a = exp2(-x * x * thick); if (x > 0.0 && uAir.z < 0.999) c = mix(air(V), c, max(a, uAir.z)); return vec4(fxFin(c * uGain.w), uA) * mix(1.0, a, uAir.z); }
`,
  PV: `
uniform highp vec4 uAt, uUp; uniform highp vec3 uHi; uniform float uBowl; varying highp vec2 vUv, vUp; varying highp vec3 vV; varying float vIn;
FX_HEAD
void main() {
highp vec3 T = vec3(uAt.x + (position.x - 0.5) * uAt.z, uAt.y + (0.5 - position.y) * uAt.z, uHi.x + uHi.y * position.z); { highp vec2 q = (T.xy - vec2(1.3, -17.0)) / vec2(3.15, 4.14); float k = length(q), s = clamp(uBowl * 2.0 - 1.0, 0.0, 1.0); vIn = 1.04 - k; if (k < 1.0 && s > 0.0) { T.xy = mix(T.xy, vec2(1.3, -17.0) + q / max(k, 0.05) * vec2(3.15, 4.14), s); T.z -= 14.0 * s * smoothstep(1.0, 0.80, k); } }   // (its corners inside the ball go to the outline and straight back from there, behind the ball's own wall)
 vUv = position.xy; vUp = vec2((T.x - uUp.x) / uUp.z + 0.5, 0.5 - (T.y - uUp.y) / uUp.z);
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P); gl_Position.z += uHi.z * gl_Position.w;
}
`,
  PF: `
uniform sampler2D uCk, uCp, uNk, uNp, uFine; uniform vec2 uMix; uniform vec3 uGrit; uniform float uBowl; varying highp vec2 vUv, vUp; varying highp vec3 vV; varying float vIn;
FX_HEAD
void main() {
vec2 u = abs(vUv - 0.5) * 2.0; float e = max(u.x, u.y) + 0.018 * sin(vUv.x * 61.0 + 2.0 * sin(vUv.y * 37.0)) * sin(vUv.y * 53.0), w = (1.0 - smoothstep(0.80, 0.975, e)) * uMix.x; vec3 c = vec3(0.0), t = vec3(0.0);
// (a coarse plate seen nearer than its picture was made for: fibres out of a finer one's picture, true to size, lie over it and roughen its outlines, so that nothing stands there blurred)
vec2 at = vUv; float grit = 0.0; if (uGrit.x > 0.01) { vec2 q = vUv * uGrit.y; q = vec2(0.84, 0.46) + 0.13 * (abs(fract(q + 0.21 * sin(q.yx * 2.3)) * 2.0 - 1.0) * 2.0 - 1.0); grit = dot(texture2D(uFine, q).rgb - textureLod(uFine, q, 5.0).rgb, vec3(1.43, 0.71, 0.24)); at += grit * uGrit.x * uGrit.z * vec2(0.8, -1.0); }
if (w > 0.002) { c = texture2D(uCk, at).rgb * w; t = texture2D(uNk, at).rgb * w; }
if (w < 0.998) { c += texture2D(uCp, vUp).rgb * (1.0 - w); t += texture2D(uNp, vUp).rgb * (1.0 - w); }
c *= 1.0 + uGrit.x * 1.9 * grit * (0.35 + 0.65 * smoothstep(0.22, 0.36, c.r - c.b)); highp float d = length(vV); vec3 V = vV / d; vec2 n = t.xy * 2.0 - 1.0; vec3 N = normalize(uTurn * vec3(n, sqrt(max(1.0 - dot(n, n), 0.03))));
if (uBowl > 0.0) c *= mix(1.0, 0.46, min(uBowl * 2.0, 1.0) * exp(-max(-vIn, 0.0) * 9.0)); float hole = uBowl > 0.5 ? smoothstep(0.02, 0.05, vIn) * min(uBowl * 2.0 - 1.0, 1.0) : 0.0; c = mix(c, vec3(0.24, 0.13, 0.155), hole);   // (on the way into the nucleus the whole one comes out of the cut, half a ball, the drawn oval its outline (sets/core.js): the cut lies in its shade there, and sinks away behind it)
gl_FragColor = done(wetted(c * c * 1.55, N, V, t.b * (1.0 - hole), uMix.y), V, d, 0.02);
if (uBowl > 1.0) { highp float x = max(d - uHaze.w, 0.0); vec3 b = mix(vec3(0.215, 0.076, 0.062), vec3(0.070, 0.022, 0.021), smoothstep(-0.15, 0.75, -V.y)); gl_FragColor = vec4(mix(gl_FragColor.rgb, fxFin(mix(b, vec3(0.105, 0.036, 0.040), hole) * uGain.w) * uA, (uBowl - 1.0) * max(1.0 - exp2(-x * x * 0.16), hole)), gl_FragColor.a); }   // (nearer still the cell round it is far behind, out of focus)
}
`,
  LV: `
attribute vec4 aCol; attribute float aLong; uniform vec4 uGround; varying vec4 vC; varying highp vec3 vV, vT; varying highp float vA; varying vec3 vN;
FX_HEAD
void main() {
highp vec3 T = position; float own = smoothstep(-8000.0, -5000.0, aLong) * smoothstep(9000.0, 6000.0, aLong); T.y = mix(T.y, level(T.y), own); T.y -= uGround.x * smoothstep(uGround.y, 0.7 * uGround.y, length(T)); vT = T; vA = aLong; vN = normal;
 vC = vec4(aCol.rgb * aCol.rgb * 1.55, aCol.a);
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P); gl_Position.z += uGround.z * gl_Position.w;
}
`,
  LF: `
uniform sampler2D uFarC, uFarN, uNearC, uNearN; uniform vec4 uMuch; uniform highp vec3 uLawn; uniform float uPale, uFar; uniform vec3 uTone; varying vec4 vC; varying highp vec3 vV, vT; varying highp float vA; varying vec3 vN;   // (uMuch: the cells' share, the vessels', how strongly it shines, how far it has gone)
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d, n0 = normalize(vN), B = normalize(vec3(0.643, 0.0, 0.766) - n0 * dot(n0, vec3(0.643, 0.0, 0.766))), A = cross(n0, B); vec3 c = vC.rgb * uTone; float g = 0.85; vec2 s = vec2(0.0); highp vec2 q = vec2(vA, vT.z);
if (d > uHaze.w + uFar) { gl_FragColor = uAir.z > 0.5 ? vec4(0.0) : vec4(fxFin(air(V) * uGain.w), uA * (1.0 - uMuch.w)); return; }   // (haze alone: no pictures read)
{ vec2 u = q / 8000.0; vec3 t = texture2D(uFarC, u).rgb, a = texture2D(uFarN, u).rgb; c *= mix(vec3(1.0), t * t * 4.0, uMuch.y); s += (a.xy * 2.0 - 1.0) * uMuch.y; g = a.b; }
if (uMuch.x > 0.0) { vec2 u = q / 256.0; vec3 t = texture2D(uNearC, u).rgb, a = texture2D(uNearN, u).rgb; c *= mix(vec3(1.0), t * t * 4.0, uMuch.x); s += (a.xy * 2.0 - 1.0) * uMuch.x; g = mix(g, a.b, 0.6 * uMuch.x); }
vec3 N = normalize(n0 + A * s.x - B * s.y);
if (uLawn.z > 0.0) { highp vec2 sw = swell(vT.xz); float k = uLawn.z * sw.y * (1.0 - smoothstep(0.16, 0.42, fwidth(sw.x))) * smoothstep(0.0, 14.0, -vT.z), w = 6.2832 * (sw.x - 0.16), feet = uLawn.x * smoothstep(uLawn.y, 0.70 * uLawn.y, -vT.z);   // (the lawn: the stroke goes over it in waves, each crest pale and wet, as far off as one can tell them apart; between the hairs' feet it is dark. uLawn: how far the hairs have grown, how far back they stand, how much of the waves)
c *= (1.0 + k * (0.05 + 0.26 * cos(w))) * mix(vec3(1.0), vec3(0.50, 0.36, 0.34), feet); N = normalize(N + vec3(0.0370, 0.0, 0.0165) * (6.5 * k * (1.0 - feet) * sin(w))); }
c = mix(c, max(c, c.r * vec3(1.0, 0.51, 0.37)), 0.9 * uPale * smoothstep(0.08, 0.36, c.r));   // (its hairs stand pale out of the red as one comes close enough to tell them apart, before that story's do)
gl_FragColor = done(wetted(c, normalize(uTurn * N), V, g * (0.4 + 0.6 * vC.a), uMuch.z), V, d, uAir.y); gl_FragColor.a *= 1.0 - uMuch.w;
}
`,
  * make(K, set, L, F, flat, lawn, pale) {
    const { THREE } = K, M = F.meta, P = M.plates, NN = M.net, v1 = v => ({ value: v }), sm = PLATES.sm, U = { uTurn: v1(new THREE.Matrix3()), uHaze: v1(new THREE.Vector4(.105, .036, .030, 3.6)), uAir: v1(new THREE.Vector3(0, .02, 0)) }, all = [];
    const tex = (k, turns, sharp) => { const t = new THREE.Texture(F.pics[k]); t.flipY = false; t.wrapS = t.wrapT = turns ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = sharp; t.needsUpdate = true; t.name = 'ns_cut/' + k; if (set.own) set.own(t); return t; };
    const ball = new THREE.Sphere(new THREE.Vector3(), 1e9), hang = (g, m, name, order) => { const e = new THREE.Mesh(g, m); g.boundingSphere = ball; e.frustumCulled = false; e.visible = false; e.name = 'ns_cut ' + name; e.renderOrder = order; L.g.add(e); return e; };
    const LAST = P.length - 1, WAY = [P.map((p, i) => i).slice(2, LAST), [2, 3, 4, 5, 6, 7, 8, LAST]], bowl = v1(0), C = [], N = []; for (const p of P) { C.push(tex('c' + p.k, false, 2)); yield; N.push(tex('n' + p.k, false, 1)); yield; }
    for (let i = 0; i < P.length; i++) {
      const p = P[i], up = P[i === 2 || i === 0 ? 0 : i === LAST ? 8 : i - 1], kids = i === 0 ? [P[1], P[2]] : i === 1 || i >= LAST - 1 ? [] : [P[i + 1]], D = F.arr('d' + p.k), H = p.hi > p.lo ? F.arr('h' + p.k) : null, n0 = NN * NN, pos = new Uint16Array(4 * (n0 + 3000)); let n = n0;
      for (let y = 0, j = 0; y < NN; y++) { let run = 0; for (let x = 0; x < NN; x++, j++) { if (H) run += H[j]; pos[4 * j] = Math.round(65535 * x / (NN - 1)); pos[4 * j + 1] = Math.round(65535 * y / (NN - 1)); pos[4 * j + 2] = H ? (pos[4 * (j - NN) + 2] || 0) / 16 + run : 0; pos[4 * j + 2] *= 16; } if (y % 40 === 39) yield; }
      // (the net ends where the lining begins: a triangle across the outline is cut there; E, how far each corner is out of the lining, in steps of the net, a hair to spare)
      const E = i => D[i] / 40 - .03, seam = new Map(), mid = (a, b) => { if (a > b) [a, b] = [b, a]; const k = a * n0 + b; let o = seam.get(k); if (o === undefined) { const t = E(a) / (E(a) - E(b)); o = n++; for (let c = 0; c < 3; c++) pos[4 * o + c] = Math.round(pos[4 * a + c] * (1 - t) + pos[4 * b + c] * t); seam.set(k, o); } return o; };
      const inKid = a => kids.some(kid => Math.abs((pos[4 * a] / 65535 - .5) * p.w + p.x - kid.x) < .47 * kid.w && Math.abs((.5 - pos[4 * a + 1] / 65535) * p.w + p.y - kid.y) < .47 * kid.w), lists = [];
      for (const hole of [false, true]) for (const st of [1, 2]) {
        const I = [], tri = (a, b, c) => { const q = [a, b, c], o = q.map(e => E(e) < 0), m = o[0] + o[1] + o[2]; if (!m || (hole && inKid(a) && inKid(b) && inKid(c))) return; if (m === 3) { I.push(a, b, c); return; } const r = []; for (let e = 0; e < 3; e++) { const f = (e + 1) % 3; if (o[e]) r.push(q[e]); if (o[e] !== o[f]) r.push(mid(q[e], q[f])); } for (let e = 1; e + 1 < r.length; e++) I.push(r[0], r[e], r[e + 1]); };
        for (let y = 0; y < NN - 1; y += st) { for (let x = 0; x < NN - 1; x += st) { const a = y * NN + x, b = a + st, c = a + NN * st, d = c + st; tri(a, c, b); tri(b, c, d); } if (y % 16 === 0) yield; }
        lists.push(new THREE.BufferAttribute(new Uint16Array(I), 1));
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, 4 * n), 4, true)); g.setIndex(lists[1]); g.userData.lists = lists; yield;
      const m = FX.shader(set, 'cut', NOSEPLATES.PV, NOSEPLATES.PF, { fhead: NOSEPLATES.AIR }, Object.assign({ uCk: v1(C[i]), uNk: v1(N[i]), uCp: v1(C[P.indexOf(up)]), uNp: v1(N[P.indexOf(up)]), uAt: v1(new THREE.Vector4(p.x, p.y, p.w, 0)), uUp: v1(new THREE.Vector4(up.x, up.y, up.w, 0)), uHi: v1(new THREE.Vector3(p.lo, (p.hi - p.lo) * 65535 / 65520, 0)), uMix: v1(new THREE.Vector2(1, 1)), uFine: v1(C[4]), uGrit: v1(new THREE.Vector3(0, p.w / 1040, .007)), uBowl: i > 7 ? bowl : v1(0) }, U)); m.blending = THREE.NoBlending;
      const e = hang(g, m, 'plate ' + p.k, -i * .1); e.userData.lists = lists; all.push(e); yield;
    }
    // the lining: three nets in one, first the side wall where the folds were: as long as that story's walls are there, ours is that alone
    const A = 'hwp'.split('').map(k => [M.nets[k], F.arr(k + 'P'), F.arr(k + 'N'), F.arr(k + 'C'), F.arr(k + 'A'), F.arr(k + 'I')]), sum = f => A.reduce((s, a) => s + f(a), 0), nv = sum(a => a[0].n), pos = new Float32Array(3 * nv), nor = new Int8Array(4 * nv), col = new Uint8Array(4 * nv), lon = new Float32Array(nv), I = new Uint16Array(sum(a => a[5].length)); let o = 0, ii = 0;
    for (const [m, p, q, c, a, x] of A) { for (let i = 0; i < m.n; i++) { for (let k = 0; k < 3; k++) { pos[3 * (o + i) + k] = m.lo[k] + m.size[k] * p[k * m.n + i] / 65535; nor[4 * (o + i) + k] = q[k * m.n + i]; } for (let k = 0; k < 4; k++) col[4 * (o + i) + k] = c[k * m.n + i]; lon[o + i] = 2 * a[i]; } yield; let run = 0; for (let i = 0; i < x.length; i++) { run = (run + x[i]) & 65535; I[ii++] = run + o; } o += m.n; yield; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aLong', new THREE.BufferAttribute(lon, 1)); g.setIndex(new THREE.BufferAttribute(I, 1)); yield;
    const own = Object.assign({ uFarC: v1(tex('cfar', true, 4)), uFarN: v1(tex('nfar', true, 2)), uNearC: v1(tex('cnear', true, 4)), uNearN: v1(tex('nnear', true, 2)), uMuch: v1(new THREE.Vector4(0, 1, 1, 0)), uGround: v1(new THREE.Vector4(0, 1, 0, 0)), uFlat: v1(flat), uLawn: v1(lawn), uPale: pale, uFar: v1(20), uTone: v1(new THREE.Vector3(1, 1, 1)) }, U), head = { head: NOSELAWN.LEVEL + NOSELAWN.SWELL, fhead: NOSEPLATES.AIR }, mat = FX.shader(set, 'lining', NOSEPLATES.LV, NOSEPLATES.LF, head, own); mat.blending = THREE.NoBlending; mat.side = THREE.DoubleSide; const skin = hang(g, mat, 'lining', -2); yield;
    // (what stands behind all of it in a room of our own: one square of the lining's own kind, so far off that it is haze alone)
    const gw = new THREE.BufferGeometry(), wm = FX.shader(set, 'lining', NOSEPLATES.LV, NOSEPLATES.LF, head, Object.assign({}, own, { uLawn: v1(new THREE.Vector3(0, 1000, 0)), uMuch: v1(new THREE.Vector4(0, 0, 0, 0)), uGround: v1(new THREE.Vector4(0, 1, 0, 0)), uFlat: v1(new THREE.Vector2(0, 40)) })); gw.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); gw.setAttribute('normal', new THREE.BufferAttribute(new Int8Array([0, 0, 127, 0, 0, 0, 127, 0, 0, 0, 127, 0, 0, 0, 127, 0]), 4, true)); gw.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(16).fill(90), 4, true)); gw.setAttribute('aLong', new THREE.BufferAttribute(new Float32Array(4), 1)); gw.setIndex([0, 1, 2, 1, 3, 2]); wm.side = THREE.DoubleSide; wm.transparent = true; wm.blending = THREE.NormalBlending; const wall = hang(gw, wm, 'wall', 6);
    const m4 = new THREE.Matrix4();
    return { all, skin, patch: A[0][5].length + A[1][5].length, wall, U, own, bowl, C, N, sink: 0, update(unit, glint, back, inward) {   // (back: how much further off all the plates count, for a network that hangs in the cell behind them; inward: on the way to the nucleus, whose own plate follows on the eighth)
      const W = WAY[inward ? 1 : 0]; let k = 0; while (k + 1 < W.length && P[W[k + 1]].w > unit * 1.15) k++; if (P[2].w < unit * 1.15) k = -1;   // (the finest that is wide enough)
      const top = k < 0 ? 0 : W[k], mix = k < 0 ? 1 : sm(1.15, 1.75, P[top].w / unit); for (const e of all) e.visible = false;
      const show = (i, m, more, hole) => { const e = all[i], u = e.material.uniforms; e.visible = true; u.uMix.value.set(m, glint); u.uGrit.value.x = i < 4 ? .9 * sm(1.3, 3, P[i].w / 2.56 / unit) : 0; u.uHi.value.z = back + 1e-4 * more; u.uHi.value.x = P[i].lo - this.sink; u.uAt.value.y = P[i].y - .3 * this.sink; e.geometry.setIndex(e.userData.lists[(hole ? 2 : 0) + ((more > 1 || P[i].w > 9 * unit || P[i].hi <= P[i].lo) && i > 2 && i < LAST ? 1 : 0)]); };
      if (k >= 0) { let j0 = k; while (j0 > (unit > 700 ? 0 : Math.max(0, k - 3)) && P[W[j0]].w < 15 * unit) j0--; for (let j = j0; j <= k; j++) show(W[j], j === k ? mix : 1, k - j, j < k && !(inward && W[j] === 8)); if (unit > 700) { show(0, 1, k + 1, true); show(1, sm(1.15, 1.75, P[1].w / unit), 0, false); } } else show(0, 1, 0, false);
      L.g.updateMatrixWorld(true); m4.copy(set.group.matrixWorld).invert().multiply(L.g.matrixWorld); U.uTurn.value.setFromMatrix4(m4); { const t = U.uTurn.value.elements, s = Math.hypot(t[0], t[1], t[2]) || 1; for (let i = 0; i < 9; i++) t[i] /= s; }
      skin.visible = true; wall.scale.set(150 * unit, 150 * unit, 1); wall.position.z = -26 * unit;
    } };
  },
};
SETS.ns_cut = function (K) { const g = SETS.ns_cut.bits(K); let r = g.next(); while (!r.done) r = g.next(); return r.value; };
SETS.ns_cut.prep = () => NOSECUT.FILE.prep();
SETS.ns_cut.bits = function* (K) {
  const set = K.newSet('ns_cut'), pale = { value: 0 }, flat = new THREE.Vector2(0, 40), lawn = new THREE.Vector3(0, 1000, 0), give = new THREE.Vector4(0, 0, 100, -1e6), L = TRIP.level(set, SETS.ns_cut.world), F = NOSECUT.FILE.F, Q = yield* NOSEPLATES.make(K, set, L, F, flat, lawn, pale), sm = PLATES.sm;
  const hairs = yield* NOSELAWN.make(set, L, F, give, flat, Q.U), shore = yield* NOSESHORE.make(set, L, F.arr('feet'), Q.U, []), every = Q.all.concat(hairs.all, shore.all, Q.skin, Q.wall); set.prime = [...every.map(e => e.geometry), ...Q.all.flatMap(e => e.userData.lists.map(l => { const g = new THREE.BufferGeometry(); g.setAttribute('position', e.geometry.attributes.position); g.setIndex(l); g.boundingSphere = e.geometry.boundingSphere; return g; }))]; NOSEHEAD.ready = true;
  return Object.assign(set, { all: Q.all, anchors: { origin: [0, 0, 0] }, labels: [], params: { trip_at: 0 }, mood: NOSECUT.MOOD, U: Q.U, place: (x, y, z, v) => v.set(x, y, z).applyMatrix4(L.g.matrixWorld),   // (a place of the cut in the world: for its names)
    update(S) {
      if (!L.put(S)) return; const unit = L.w * 1e6, D = Q.own.uMuch.value; if (L.lw > -1.5) { for (const e of every) e.visible = false; NOSESHORE.ON.value = 0; return; }   // (before the folds' ends go, all of it is hidden behind them)
      const inward = S.ns_inward > 0;  Q.bowl.value = inward ? (.5 * sm(4.80, 5.10, -L.lw) + .5 * sm(5.14, 5.24, -L.lw) + sm(5.65, 6.2, -L.lw)) : 0; Q.sink = inward ? 0 : .031 * sm(6.12, 6.42, -L.lw); shore.update(unit, !inward || L.lw > -5.3);
      Q.update(unit, (1 - .6 * sm(1000, 1800, unit)) * (.12 + .88 * sm(110, 250, unit)), .02 * sm(0, .2, S.ns_net || 0), inward); D.set(1 - sm(1500, 2600, unit), .25 + .75 * sm(250, 900, unit), .3 + .7 * sm(110, 250, unit), 0);
      const room = FX.u.uAR.value > .5, thick = .02 + .06 * (1 - sm(170, 700, unit)) * sm(35, 90, unit); Q.U.uAir.value.set(room ? 0 : 1 - sm(170, 520, unit), thick, room ? sm(5, 12, unit) : 0); Q.own.uFar.value = Math.sqrt(7 / thick); { const o = 1 - sm(5.2, 5.7, -L.lw); Q.wall.visible = unit < 2300 && o > .003 && FX.u.uAR.value < .5; Q.wall.material.uniforms.uMuch.value.w = 1 - o; }
      give.set(NOSECUT.ours(unit), 0, unit, 0); pale.value = 1 - sm(34, 90, unit); flat.set(1 - sm(300, 640, unit), 3 + 37 * sm(60, 190, unit)); { const [on, r] = hairs.update(unit); lawn.set(on, r, 1 - sm(240, 560, unit)); } { const t = sm(2.32, 2.62, -L.lw), e = 1 - sm(2.02, 2.22, -L.lw); Q.own.uTone.value.set(.60 + .40 * t + .10 * e, .62 + .38 * t + .18 * e, .68 + .32 * t + .18 * e); }   // (in the shade of that story's walls as long as they are there)
      Q.skin.renderOrder = L.lw > -NOSEHEAD.WHOLE ? 3 : -2; Q.skin.geometry.setDrawRange(unit < 150 ? Q.patch : 0, Infinity); Q.own.uGround.value.set(give.x > .02 ? 4 : 0, Math.max(1, give.x), L.lw > -NOSEHEAD.WHOLE ? 3e-3 : 0, 0); if (give.x > 40 * unit) Q.skin.visible = false;
    } });
};
SETS.ns_cut.world = { unit: 1e-6, at: WORLD.SITE, lw: [-1.36, -1.46, -12, -12] };
