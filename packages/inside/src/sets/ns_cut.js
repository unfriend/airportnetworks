// The two lower folds of the nose cut across, from the whole scrolls with the bone curled up in them down to the cells of their lining: one unbroken cut, in plates one inside the other (plates.js; models/ns_cut.py:
// how they were made; notes/ns_cut.md: what they follow). A set of the nose's wing (src/wings/nose.mjs), in the frame of the flu story's lawn: micrometres, 0 the skin of its own cell, y out of the lining,
// z towards who looks. That story's hairs beat on it; its cut head stands round it and turns until the cut faces us; its folds' rear ends are drawn off (NOSEHEAD); its cell opens among ours.
// That story's cut head on our way (the wing's edits call this from its own set, sets/head.js). As one comes near it turns by 50 degrees about the place we go to, so that one looks at the folds from the throat's side; then the
// short rear ends of the lower and the middle fold, all that lies before one plane across them and stands out from the side wall, are drawn off backwards as one piece and melt: what is left is their section, ours.
//   turn(L)      after L.put: the turn, the piece's way, how much of its walls gives way to our lining (behind(lw), micrometres behind the cut)
//   ready        our plates are there (set by our own set): before that nothing of it is taken away;  fold(): in pieces, which corners of its walls stand out from the side wall (WALL: that wall without its folds, hundredths of a centimetre
//                from the place, a number every 2 mm along the head and up; written by models/ns_cut.py's field, thinned out)
const NOSEHEAD = (() => {
  const AT = [-2.4714, 1.1473284, -1.0532], T = -50 * Math.PI / 180, C = Math.cos(T), Z = Math.sin(T), ALONG = [C, 0, Z], OUT = [-Z, 0, C], TOP = 1.55, WALL = [31,17,[-7,-9,-12,-15,-18,-22,-27,-31,-33,-33,-32,-30,-30,-30,-31,-34,-36,-37,-35,-33,-29,-23,-13,0,11,14,13,6,2,-1,-3,-15,-16,-19,-21,-23,-26,-29,-31,-33,-33,-32,-31,-31,-31,-32,-34,-36,-36,-34,-32,-30,-26,-21,-14,-6,0,0,-4,-6,-7,-8,-19,-20,-21,-24,-26,-28,-30,-31,-33,-33,-32,-31,-31,-31,-32,-33,-33,-32,-31,-29,-28,-27,-25,-23,-22,-21,-20,-22,-23,-23,-23,-21,-21,-22,-25,-28,-29,-31,-32,-33,-33,-32,-32,-32,-32,-32,-33,-32,-31,-30,-28,-27,-27,-27,-27,-30,-33,-34,-35,-34,-33,-33,-21,-21,-23,-27,-30,-32,-34,-35,-35,-35,-34,-34,-34,-34,-34,-34,-33,-31,-30,-28,-27,-27,-27,-27,-33,-39,-44,-52,-42,-35,-34,-22,-22,-25,-29,-33,-35,-37,-37,-37,-37,-37,-36,-36,-36,-35,-34,-32,-30,-29,-27,-27,-26,-26,-27,-33,-41,-56,-85,-74,-46,-39,-19,-20,-24,-29,-33,-36,-38,-38,-38,-38,-37,-37,-36,-36,-35,-33,-31,-29,-28,-27,-27,-26,-26,-27,-33,-39,-56,-95,-101,-81,-70,-12,-14,-18,-24,-29,-32,-34,-35,-35,-35,-35,-36,-36,-35,-34,-32,-31,-29,-28,-28,-27,-27,-27,-28,-33,-36,-46,-80,-99,-91,-84,-11,-11,-14,-18,-23,-27,-29,-31,-32,-33,-34,-35,-36,-35,-34,-33,-32,-31,-29,-29,-28,-28,-28,-29,-33,-34,-35,-46,-62,-53,-44,-11,-11,-14,-18,-22,-26,-28,-30,-32,-33,-34,-35,-36,-36,-35,-34,-33,-32,-31,-30,-28,-28,-28,-28,-31,-31,-28,-27,-28,-28,-28,-11,-12,-15,-19,-23,-26,-29,-30,-32,-33,-35,-36,-36,-37,-36,-35,-34,-32,-30,-28,-26,-25,-25,-26,-29,-28,-25,-24,-25,-26,-27,-9,-10,-14,-18,-22,-26,-28,-30,-31,-33,-34,-35,-36,-36,-35,-34,-32,-30,-26,-20,-19,-20,-20,-21,-24,-24,-23,-23,-23,-25,-27,-4,-6,-10,-15,-18,-22,-25,-27,-29,-31,-32,-33,-33,-33,-32,-31,-27,-20,-13,-11,-13,-15,-15,-16,-18,-19,-19,-19,-20,-22,-22,2,0,-5,-10,-13,-17,-20,-23,-26,-28,-29,-29,-29,-29,-28,-23,-14,-9,-7,-7,-9,-10,-10,-10,-11,-11,-11,-12,-12,-13,-12,8,6,2,-3,-7,-11,-15,-19,-22,-23,-24,-24,-24,-22,-17,-9,-6,-6,-6,-5,-3,-1,1,1,1,1,2,2,0,1,3,15,14,10,4,-1,-5,-9,-13,-16,-18,-18,-19,-17,-12,-5,-4,-4,-5,-2,4,10,14,15,15,15,16,17,18,19,23,26,23,22,21,15,7,2,-2,-5,-8,-10,-11,-12,-8,-1,0,-2,-3,0,9,21,24,24,22,20,19,20,21,24,31,37,38]];
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), g3 = a => `vec3(${a.map(e => e.toFixed(6)).join(', ')})`;
  const wall = (x, y) => { const [nx, ny, W] = WALL, a = Math.min(nx - 1.001, Math.max(0, (x + 3) * 5)), b = Math.min(ny - 1.001, Math.max(0, (y + 1.4) * 5)), i = a | 0, j = b | 0, e = a - i, f = b - j, k = j * nx + i; return .01 * ((W[k] * (1 - e) + W[k + 1] * e) * (1 - f) + (W[k + nx] * (1 - e) + W[k + nx + 1] * e) * f); };
  const H = { ready: false, piece: null, bite: { value: new THREE.Vector2(0, 0) }, other: { value: new THREE.Vector2(1, 0) }, share: { value: 1 }, behind: lw => 350 + 15600 * sm(1.80, 2.04, -lw),
    // (the words of its shader: stay where fxCov is 1; its cut is clean, a share of the pixel's samples)
    HEAD: `if (uBite.x != 0.0) { vec3 q = vCm - ${g3(AT)}; float ahead = dot(q, ${g3(OUT)}), on = min(ahead, vFold - 0.002); if (uBite.y > 0.0) on = max(on, min(min(ahead + uBite.y, 0.03 - ahead), 0.95 - length(vec2(dot(q, ${g3(ALONG)}), q.y)))); fxCov *= fxEdge(on * uBite.x); }`,
    // (a second mesh of the same corners, whose triangles are named once ours are ready)
    rear(g) { const r = new THREE.BufferGeometry(); for (const k in g.attributes) r.setAttribute(k, g.attributes[k]); r.setIndex(new THREE.BufferAttribute(new g.index.array.constructor(3), 1)); r.userData = g.userData; r.boundingSphere = g.boundingSphere; H.from = g; H.to = r; H.job = null; H.done = false; return r; },
    * fold() {
      const g = H.from, B = g.userData.box, P = g.attributes.position, a = P.array, st = P.data ? P.data.stride : P.itemSize, n = P.count, F = new Float32Array(n), A = new Uint8Array(n), k = P.normalized ? 1 / (a instanceof Uint16Array ? 65535 : 1) : 1, I = g.index.array, J = [];
      for (let i = 0; i < n; i++) {
        const x = a[st * i] * k * B[1][0] + B[0][0] - AT[0], y = a[st * i + 1] * k * B[1][1] + B[0][1] - AT[1], z = a[st * i + 2] * k * B[1][2] + B[0][2] - AT[2], near = Math.abs(x) < 4 && Math.abs(y) < 4;
        F[i] = near ? Math.min(z - wall(x, y), y + 1.2, TOP - .9 * Math.max(x * ALONG[0] + z * ALONG[2] - .6, 0) - y, 1.7 - x) : -1; A[i] = F[i] > 0 && x * OUT[0] + z * OUT[2] > 0 ? 1 : 0; if (i % 6000 === 5999) yield;
      }
      yield; for (let i = 0; i < I.length; i += 3) { if (A[I[i]] | A[I[i + 1]] | A[I[i + 2]]) J.push(I[i], I[i + 1], I[i + 2]); if (i % 60000 === 59997) yield; }
      const f = new THREE.BufferAttribute(F, 1); g.setAttribute('aFold', f); H.to.setAttribute('aFold', f); H.to.setIndex(new THREE.BufferAttribute(new I.constructor(J), 1));
    },
    turn(L) {
      if (H.from && !H.done) { H.job = H.job || H.fold(); H.done = H.job.next().done; }   // (a piece of it a frame)
      const lw = L.lw, a = T * sm(1.36, 1.68, -lw), e = H.ready && H.done ? sm(1.50, 1.82, -lw) : 0, g = L.g;
      v.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position); g.quaternion.multiply(q.setFromAxisAngle(Y, a)); w.set(...AT).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion); g.position.copy(v).sub(w);
      H.bite.value.set(e > 0 ? -1 : 0, e >= 1 ? Math.max(0, 6e-5 * H.behind(lw) - .06) : 0); const p = H.piece; if (p) { H.share.value = 1 - sm(.42, .98, e); p.visible = e > 0 && H.share.value > .003; p.position.set(3.2 * e, -.3 * e, .3 * e); p.updateMatrix(); }
    } };
  return H;
})();
const NOSECUT = { FILE: PLATES.file('ns_cut', "the nose's cut"), OURS: 0, FAR: { value: 1e6 }, OPEN: { value: 0 }, ours: w => { const x = (46 - w) / 34.5; return x <= 0 ? .01 : x > .995 ? 1e6 : 40 * x * x / (1 - x); }, GIVE: [-4.80, -5.18], open: lw => Math.max(0, (lw - NOSECUT.GIVE[0]) / (NOSECUT.GIVE[1] - NOSECUT.GIVE[0])), UNDER: -1.23, MOOD: { top: '#3a1a16', low: '#200d0b', pool: '#8f4d42', size: 1.25, up: .30 } };   // (OURS: how far behind the cut that story's lawn stands in the place of ours, um; ours: at so many um a view unit: from the cut's edge back to the horizon; FAR: its ground goes no further than this while ours lies behind it, or it stood out at the horizon in its own haze; UNDER: the lower fold's lower edge, cm: what lies under it stays that story's; OPEN, open: how far that has come, 0 to 1; GIVE: while these widths go by, the fronts of the cells are cut open, one after another: NOSEOPEN)
// How our wall gives way to that story's open cell, which stands right behind it: the front of the middle cell is cut away from the top down, along its own borders, then its neighbours', one after another outwards. The edge
// is a clean lip that catches the light. Its lawn takes ours' place from the cut's edge back to the horizon (NOSECUT.OURS), its tone taken on by ours before (uPale). SEAMS: twelve borders of that story's cut face, a tenth of a micrometre, every 3 um down (its picture
// face; models/ns_cut.py, seams): six on each side of the middle cell.
const SEAMS = [-326,-271,-191,-133,-97,-34,56,73,116,164,202,262,-326,-271,-192,-131,-93,-32,56,73,117,164,202,262,-326,-273,-197,-132,-93,-33,51,72,116,166,206,262,-324,-278,-198,-134,-94,-38,46,69,117,166,208,262,-327,-284,-201,-127,-93,-41,44,72,119,161,213,264,-322,-288,-188,-121,-84,-37,47,82,122,163,209,262,-323,-287,-187,-117,-77,-33,49,87,123,166,209,257,-324,-279,-191,-116,-78,-34,49,82,122,171,209,254,-309,-273,-197,-127,-87,-41,46,71,114,168,204,259,-298,-266,-201,-127,-91,-42,41,61,107,162,198,269,-291,-266,-204,-112,-84,-38,39,57,106,157,196,284,-287,-266,-204,-103,-66,-26,33,49,98,154,192,292,-297,-261,-187,-91,-29,-12,8,24,79,153,184,282,-313,-263,-186,-116,-49,-12,8,20,86,166,187,256,-326,-269,-188,-116,-51,-12,8,20,88,164,188,247,-329,-273,-182,-122,-52,-12,8,20,86,163,183,247,-324,-273,-182,-122,-54,-12,8,20,82,158,182,251];
// The lawn of hairs before that story's own come, a third of a millimetre to a twentieth a view unit: on every cell that bears hairs (models/ns_cut.py, tufts: a square of 256 um that repeats, as that story's cells do) a tuft of
// flat blades, solid ones, a triangle or three each, bent by that story's own table of the stroke, at that story's own moment (swell, word for word its own): so its hairs go on where these leave off. What throws light back is
// worked out at the corners alone. Three nets: all of it far off (every second cell, one broad blade), two blades a cell in the first row, and from close to five fine ones on the first rows of cells.
//   BEAT   that story's table (its own set writes it here);  make(set, L, F, give, flat)   in pieces: { meshes, update(unit), GROWN }
const NOSELAWN = {
  BEAT: { value: null },
  SWELL: `vec2 swell(highp vec2 p) {
float a = 0.55 * sin(p.x * 0.0231 + 1.7 * sin(p.y * 0.0173) + 0.6) + 0.35 * sin(p.y * 0.031 + 1.3 * sin(p.x * 0.0137 + 2.0)) + 0.14 * sin(p.x * 0.083 + p.y * 0.057);
float g = 0.5 + 0.5 * sin(p.x * 0.019 - uT * 0.31 + 1.4 * sin(p.y * 0.023 + uT * 0.12));
return vec2(uT * 1.15 + dot(p, vec2(0.0370, 0.0165)) + 0.42 * a, mix(0.66, 1.0, g)); }
`,
  LEVEL: 'uniform highp vec2 uFlat; float level(highp float y) { return y > 0.0 ? mix(y, y * uFlat.y / (uFlat.y + y), uFlat.x) : y; }\n',   // (the fold's upper side rises behind our place: as one comes down to the lawn that hill sinks, or it hid the passage)
  VERT: `
attribute vec4 aFoot, aBlade; attribute vec2 iAt; uniform highp sampler2D uBeatT, uGround; uniform highp vec4 uGive; uniform highp vec2 uGrow; uniform vec4 uHaze; uniform float uAir; varying vec3 vC;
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
vC = mix(vec3(0.150, 0.034, 0.027), vec3(0.74, 0.405, 0.315), smoothstep(0.02, 0.95, up)) * (0.80 + 0.40 * r2) * crest * (0.50 + 0.62 * sqrt(max(1.0 - tk * tk, 0.0))) + vec3(1.0, 0.86, 0.76) * (gl * s * s * (0.10 + 0.50 * smoothstep(0.75, 0.99, tip.y) * smoothstep(0.3, 0.9, r2)));
float x = max(d - uHaze.w, 0.0); vC = mix(vC, mix(uHaze.rgb, vec3(0.215, 0.084, 0.063), uAir), 1.0 - exp2(-x * x * 0.020)); vC = fxFin(vC * uGain.w); gl_Position = fxClip(P);
}
`,
  FRAG: 'uniform vec4 uHaze; varying vec3 vC;\nFX_HEAD\nvoid main() { gl_FragColor = vec4(vC, uA); }\n',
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
    return { all, update(unit) { const on = unit > 11 ? 1 - sm(250, 410, unit) : 0, r = Math.min(1150, 4.7 * unit), close = 1 - sm(300, 330, unit), fine = 1 - sm(110, 170, unit); far.put(on, r, close > 0 ? 1 : 0, 4, unit); mid.put(on * close, r, 0, 1, unit); near.put(on * fine, r, 0, 1, unit); return [on, r]; } };
  },
};
const NOSEOPEN = {
  vhead: NOSELAWN.LEVEL, move: 'T.y = level(T.y);',   // (close to, our lawn lies under that story's slime everywhere, as its own does: where it stood out of it, it was grey beside gold)
  head: NOSELAWN.SWELL + `uniform highp vec3 uLawn; uniform sampler2D uSeams; uniform float uPale; uniform highp vec4 uGive; uniform highp vec2 uRear;   // (how far back the lawn is that story's, um; how far the wall has opened, 0 to 1; um a view unit; under this height what lies there is that story's)
float gone(float k) { float a = clamp((uGive.y - 0.1 * k) * 2.5, 0.0, 1.0); return uGive.z * 9.0 * a * a * sqrt(a); }
float thick(float o) { return clamp(o / (0.2 * uGive.z), 0.12, 1.0); }   // (the lip is thin while a cell has only begun to open)`,
  // (from afar only what the cut has opened is ours: its faces, and the side wall before it; the lining behind it comes from the cut's edge back, uRear.x: how far, um; uRear.y: 1 as long as that story's head stands round it)
  see: 'seen', first: `float lip = 9.0, seen = 1.0; if (vT.y < uGive.w) discard;
if (uRear.y > 0.0) { float n = 1.0 + 0.08 * sin(vT.x * 0.0021 + 2.0 * sin(vT.y * 0.0013)) * sin(vT.y * 0.0017 + 1.0);
seen = vT.z < 0.0 ? smoothstep(1.3, 0.8, -vT.z * n / uRear.x) * mix(1.0, smoothstep(13000.0, 10400.0, length(vT.xy) * n), smoothstep(400.0, 1100.0, -vT.z)) : mix(1.0, smoothstep(15400.0, 13400.0, vT.x * n) * smoothstep(-12300.0, -11300.0, vT.y), smoothstep(200.0, 700.0, vT.z));
if (seen < 0.004) discard; }
if (vT.y > 0.2 || vT.z < -3.0) { if (length(vec2(vT.x * 0.3, vT.z)) < uGive.x * (1.0 + 0.12 * sin(vT.x * 0.9) * sin(vT.z * 0.8))) discard; }
else if (uGive.y > 0.0) {
highp float d = max(-vT.y, 0.0), x = vT.x, v = (d / 3.0 + 0.5) / 17.0; highp vec4 A = texture2D(uSeams, vec2(0.1667, v)), B = texture2D(uSeams, vec2(0.5, v)), C = texture2D(uSeams, vec2(0.8333, v)), a = step(A, vec4(x)), b = step(B, vec4(x)), c = step(C, vec4(x));
highp vec4 l = max(max(mix(vec4(-40.0), A, a), mix(vec4(-40.0), B, b)), mix(vec4(-40.0), C, c)), r = min(min(mix(A, vec4(40.0), a), mix(B, vec4(40.0), b)), mix(C, vec4(40.0), c));
highp float x0 = max(max(l.x, l.y), max(l.z, l.w)), x1 = min(min(r.x, r.y), min(r.z, r.w)), n = dot(a + b + c, vec4(1.0)) - 6.0, wide = 0.5 * (x1 - x0), s = (x - x0) / wide - 1.0, own = gone(abs(n)), low = own > 0.0 ? d - own + 0.6 * wide * s * s : 99.0, under = d - 48.5;
if (under > 0.0) { low = gone(6.0) > 48.5 ? d - gone(6.0) : 99.0; if (own > 48.5) low = min(low, under); }   // (the tissue under the cells keeps its front until the last of them is open)
if (low < 0.0) discard;
highp float oL = gone(abs(n - 1.0)), oR = gone(abs(n + 1.0)); float L = length(vec2(x - x0, max(d - oL + 2.4, 0.0))), R = length(vec2(x1 - x, max(d - oR + 2.4, 0.0))); lip = min(0.8 * low / thick(own), under > 0.0 ? 99.0 : min(L / thick(oL), R / thick(oR))) / uGive.z; }`,
  // (the lawn: the stroke goes over it in waves, each crest pale and wet, as far off as one can tell them apart; between the hairs' feet it is dark. uLawn: how far the hairs have grown, how far back they stand, how much of the waves)
  last: `if (uLawn.z > 0.0 && (vT.y > 0.2 || vT.z < -3.0)) { highp vec2 sw = swell(vT.xz); float k = uLawn.z * sw.y * (1.0 - smoothstep(0.16, 0.42, fwidth(sw.x))) * smoothstep(0.0, 14.0, -vT.z), w = 6.2832 * (sw.x - 0.16), feet = uLawn.x * smoothstep(uLawn.y, 0.70 * uLawn.y, -vT.z);
c *= (1.0 + k * (0.05 + 0.26 * cos(w))) * mix(vec3(1.0), vec3(0.50, 0.36, 0.34), feet); N = normalize(N + uTurn * vec3(0.0370, 0.0, 0.0165) * (6.5 * k * (1.0 - feet) * sin(w))); }
if (vT.y > 0.2 || vT.z < -3.0) c = mix(c, max(c, c.r * vec3(1.0, 0.51, 0.37)), 0.9 * uPale * smoothstep(0.08, 0.36, c.r));   // (its hairs stand pale out of the red as one comes close enough to tell them apart, before that story's do)
if (lip < 0.3) { float q = lip / 0.030; c = mix(c * (1.0 - 0.60 * exp(-(q - 1.3) * (q - 1.3) * 9.0)) * (1.0 - 0.28 * exp(-0.5 * q)), vec3(0.80, 0.40, 0.30) * (1.0 - 0.45 * q * q), 1.0 - smoothstep(0.85, 1.05, q)); }`,
};
SETS.ns_cut = function (K) { const g = SETS.ns_cut.bits(K); let r = g.next(); while (!r.done) r = g.next(); return r.value; };
SETS.ns_cut.prep = () => NOSECUT.FILE.prep();
SETS.ns_cut.bits = function* (K) {
  const near = { value: 0 }, set = K.newSet('ns_cut'), pale = { value: 0 }, flat = new THREE.Vector2(0, 40), lawn = new THREE.Vector3(0, 1000, 0), give = new THREE.Vector4(0, 0, 100, -1e6), rear = new THREE.Vector2(350, 1), seams = new THREE.DataTexture(Uint16Array.from(SEAMS, e => THREE.DataUtils.toHalfFloat(e / 10)), 3, 17, THREE.RGBAFormat, THREE.HalfFloatType), L = TRIP.level(set, SETS.ns_cut.world), F = NOSECUT.FILE.F, M = F.meta, last = M.plates.length - 1, W = M.plates.slice(0, M.floor).map(p => p.w), Q = yield* PLATES.bits(K, set, L, F, { name: 'ns_cut', ride: { uniforms: { uNigh: near }, depth: 'if (uNigh > 1.0) c1 = fxClip(P + vV * (T.y > -1.0 ? 0.0 : T.y > -46.0 ? 0.012 : 0.15)); else c1.z -= uNigh * c1.w;' }, stacks: [[0, M.floor - 1, 4], [M.floor, last, 1, 1, 80]], mask: .16, wall: true, lean: 4.4, open: Object.assign({ uniforms: { uSeams: { value: seams }, uGive: { value: give }, uPale: pale, uFlat: { value: flat }, uLawn: { value: lawn }, uRear: { value: rear } } }, NOSEOPEN), clear: [0, M.floor], haze: [.105, .036, .030, 3.6] }), U = Q.U, sm = PLATES.sm;
  seams.minFilter = seams.magFilter = THREE.LinearFilter; seams.needsUpdate = true; if (set.own) set.own(seams); set.prime = Q.all.map(e => e.geometry); { const w = Q.wall.material.uniforms; w.uGive = { value: new THREE.Vector4(0, 0, 100, -1e6) }; w.uPale = { value: 0 }; w.uNigh = { value: 0 }; w.uFlat = { value: new THREE.Vector2(0, 40) }; w.uLawn = { value: new THREE.Vector3(0, 1000, 0) }; w.uRear = { value: new THREE.Vector2(0, 0) }; for (let i = M.floor; i <= last; i++) { Q.all[i].material.uniforms.uFlat = w.uFlat; Q.all[i].material.uniforms.uLawn = w.uLawn; } w.uSee = { value: new THREE.Vector4(1e12, 1e12, 0, 0) }; Q.wall.material.transparent = true; }   // (what is far off goes over into that story's own backdrop when all else of ours is gone: over the backdrop, under the slime)
  const hairs = yield* NOSELAWN.make(set, L, F, give, flat, U); set.prime.push(...hairs.all.map(e => e.geometry)); NOSEHEAD.ready = true;
  return Object.assign(set, { all: Q.all, anchors: { origin: [0, 0, 0] }, labels: [], params: { trip_at: 0 }, mood: NOSECUT.MOOD, U, place: (x, y, z, v) => v.set(x, y, z).applyMatrix4(L.g.matrixWorld),   // (a place of the cut in the world: for its names)
     
    update(S) {
      if (!L.put(S)) return; const unit = L.w * 1e6;
      U.uSee.value.set(4e6, 1e6, 0, 1); rear.set(NOSEHEAD.behind(L.lw), unit < 2300 ? 0 : 1); near.value = unit < 50 ? 2 : unit < 1500 ? 0 : .0006;   // (2: our wall stands before that story's closed cells, the same place in the picture a little nearer to the eye, the tissue under them more so)
      U.uAir.value = FX.u.uAR.value < .5 ? 1 - sm(170, 520, unit) : 0; { const o = 1 - sm(5.2, 5.7, -L.lw); Q.wall.visible = unit < 2300 && o > .003 && FX.u.uAR.value < .5; Q.wall.material.uniforms.uSee.value.x = 1e12 * o; } Q.update(unit, (1 - .6 * sm(1000, 1800, unit)) * (.12 + .88 * sm(110, 250, unit)), unit < 11.5 ? 1 : W.reduce((a, w) => (w > unit * 1.15 ? w : a)) > 2.5 * unit ? 3 : 9);   // (the coarser ones stand in the haze by then)
      give.set(NOSECUT.ours(unit), NOSECUT.open(L.lw), unit, unit < 2300 ? -1e6 : 1e4 * NOSECUT.UNDER); pale.value = 1 - sm(34, 90, unit); flat.set(1 - sm(300, 640, unit), 3 + 37 * sm(60, 190, unit)); { const [on, r] = hairs.update(unit); lawn.set(on, r, 1 - sm(500, 1300, unit)); } if (give.y >= 1) for (const e of Q.all.concat(hairs.all)) e.visible = false;
    } });
};
SETS.ns_cut.world = { unit: 1e-6, at: WORLD.SITE, lw: [-1.36, -1.46, -5.7, -5.8] };
