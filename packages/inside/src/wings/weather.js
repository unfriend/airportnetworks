// The heaped clouds over Austria from fifty kilometres off, in the place of dive3's puffs (which looked like broken limestone from above). They stand where the painted weather lies (the ground's shader, outer.mjs:
// the same two pictures, the same light): five thin slices of each cloud, one over the other, drawn up out of the ground's picture as one comes down. The lowest is as wide as the cloud, a flat base a kilometre
// up; each above it holds only what is as thick as that. So a painted cloud becomes one that stands, in its own place, its rim as soft as the picture's, and nothing is exchanged. Where there are squares of them
// says a list (clouds.bin, 'evening.cells': src/models/vienna/cells.py): three strips, each from far to near, for the slices have no depth of their own.
const SHEET_MOVE = EARTH.WATER + `varying highp vec3 vSun, vAmb, vOver; varying highp vec4 vWe; varying highp vec2 vCut; uniform highp vec4 uPuff, uGr;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 B = mat3(uDraw); float k = length(B[0]) * exp2(3.3219281 * uZ) * 0.5, i = floor(vKind.x + 0.5); vec2 m = p.xz * k; float r = length(m);
  p.y += (uPuff.y * (1000.0 + 260.0 * i) + 3000.0 * smoothstep(5.0, 5.4, uZ)) / k;   // (from higher up the land is drawn steeper than it is: peaks stuck out of the clouds like thorns)
  vWe = vec4(m / 3.6e5, 0.0, uPuff.x * smoothstep(3.3e5, 2.9e5, r)); vCut = vec2(0.15 * i, 0.50 + 0.065 * i); n = vec3(0.0, 1.0, 0.0);
  vec3 E = (uEyeC - uDraw[3].xyz) * B / dot(B[0], B[0]) - p, V = normalize(E); ${EARTH.LIGHT} ${EARTH.LAID}
  float h = exp2(3.3219281 * uZ - 12.5508), f = (1.0 - exp(-0.8 * max(length(E) * k * (1.0 - exp(-h)) / h - 13500.0, 0.0) / 30000.0)) * smoothstep(4.9, 4.2, uZ);
  vSun = lSun * (1.0 - f); vAmb = lAmb * (1.0 - f); vOver = lOver * (1.0 - f) + uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)) * f;
}`;
const SHEET_BODY = WEATHER_IN + `varying highp vec3 vSun, vAmb, vOver; varying highp vec4 vWe; varying highp vec2 vCut; uniform sampler2D uWea;
` + WEATHER_LIT + `void d3Body(inout Surf s, vec3 L) {
  vec2 t = weAll(vWe.xy, weBank(vWe.xy)); s.sun = 0.0; s.ao = 0.0; float a = weOn(t.x); s.glow = weLit(t, vSun, vAmb) * vCut.y + vOver; d3Hz.y *= (vCut.x > 0.0 ? smoothstep(vCut.x, vCut.x + 0.46, a * min(t.x / 2.2, 1.0)) : a) * vWe.w;
}`;
function* viennaSheet(set, UNIT) {
  const T = FORMS.table('evening.cells'), G = FORMS.anchor('evening.cells'), n = G.n, P = G.step, half = n / 2, B = OUTSIDE.HEAD * Math.PI / 180, s = Math.sin(B), c = Math.cos(B), S = [[], [], []], turn = { k: 0 };
  // (each square by how far it is along the way one looks, and how far to the side)
  for (let j = 0; j < n; j++, yield) for (let i = 0; i < n; i++) { const o = j * n + i; if (!(T[o >> 3] >> (o & 7) & 1)) continue; const e = (i + .5 - half) * P, u = (half - j - .5) * P, x = e * c - u * s; S[x < -7e4 ? 0 : x > 7e4 ? 2 : 1].push([e * s + u * c, i, j]); }
  const mats = [], out = []; for (const L of S) {
    L.sort((a, b) => b[0] - a[0]); const at = new Map(), pos = [], K = [], I = []; const v = (i, j, h) => { const k = (j * (n + 1) + i) * 5 + h; let q = at.get(k); if (q === undefined) { q = pos.length / 3; at.set(k, q); const e = (i - half) * P, z = (j - half) * P; pos.push(e / UNIT, (Math.sqrt(6371000 * 6371000 - e * e - z * z) - 6371000) / UNIT, z / UNIT); K.push(h, 0, 0, 0); } return q; };
    for (const [, i, j] of L) { if (++turn.k % 200 === 0) yield; for (let h = 0; h < 5; h++) { const a = v(i, j, h), b = v(i + 1, j, h), d = v(i, j + 1, h), e = v(i + 1, j + 1, h); I.push(a, d, b, b, d, e); } }
    const g = new THREE.BufferGeometry(), m = pos.length / 3; g.name = 'evening sheet'; g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute('aUv', new THREE.BufferAttribute(new Uint16Array(2 * m), 2, true)); g.setAttribute('aKind', new THREE.BufferAttribute(Uint8Array.from(K), 4));
    g.setIndex(new THREE.BufferAttribute(m > 65535 ? Uint32Array.from(I) : Uint16Array.from(I), 1)); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: I.length / 3 }; g.computeBoundingSphere(); g.boundingSphere.radius += 5000 / UNIT; yield;
    const mat = EARTH.over(D3.mat('dry', { geo: g, pull: true, side: 'both', move: SHEET_MOVE, body: SHEET_BODY, uniforms: Object.assign({ uPuff: { value: new THREE.Vector4() } }, EARTH.some('uEs', 'uSun', 'uAmb', 'uAir', 'uGl', 'uHz', 'uPl', 'uSh', 'uReach', 'uGr', 'uWea', 'uCov')) })), o = EARTH.mesh(set, g, mat, 'cloud', 10); o.frustumCulled = true; mats.push(mat); out.push(o); yield;
  }
  return { list: out, mats, tris: out.reduce((t, o) => t + o.geometry.userData.tris, 0) };
}
