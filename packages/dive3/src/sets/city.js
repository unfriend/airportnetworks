// All the way in 3, city (S2): Vienna at evening from about 10 km up to the edge of the park. The models are data/city.bin
// (src/models/city.mjs and city-*.mjs, src/notes/S2.md), in metres about the spot, laid by one scale and one place: nothing is placed here.
//
// One text for houses, landmarks, bridges, trees and wood. aKind.x says what a face is: 0 a wall with windows, 1 a roof (with aKind.y 1 one that wears the strip of town, city-roofs.mjs: the front's roof, the yard behind it with its wings and trees), 2 a flat roof or paving, 3 stone, 4 a glass front, 5 leaves; aUv its place on the wall (metres / 512, / 256).
// The shade of the houses over the way: aBake.y holds how high they stand towards the evening sun, as a tangent, so the edge of the shade climbs
// the walls as the sun does. All that can be worked out a corner is: d3Move leaves in the varyings, for the body,
//   vKind.x 0 a front, 1 a plain face, 2 leaves (they wear the picture of crowns), 4 the strip of town (vUv in it), 3 the canal's water (its light is all in vCol);  vKind.z the sun, before its clamp;  vCol.a the face's own light in the mean;
//   a front: vUv in windows, vKind.w windows a pixel (one over), vBake.y how much of its windows is left, vBake.z of the light at its foot;  a plain face: vUv in the noise, vBake.z how strong it is.
// The models' files are in metres; the set lays them in its own units of CITY_U metres (float32 and 16 bits hold there).
const CITY_U = 15000, CITY_LIFT = `uniform sampler2D uHigh;
float cityLift(inout vec3 p) {
  vec3 m = p * 15000.0; m.y += texture2D(uHigh, m.xz / 16500.0 + 0.5).r * 400.0 - dot(m.xz, m.xz) / 12742000.0; p = m / 15000.0;
  return distance((uDraw * vec4(p, 1.0)).xyz, uSeat) * exp2(3.3219281 * uZ) / 2856.0;   // (metres a pixel of the headset)
}
// (the same for this picture's own pixels, that a small window is as calm)
float cityFar(float w) { return w * 2856.0 * length(modelMatrix[0].xyz) / (uPx * projectionMatrix[1][1]); }
`;
// The light the land stands in (globe.js), as the painted ground has it: the land's own at the rim (own 1), and by uFar for all of it while the town is a patch in
// that land (the paint is that much paler than the land's picture, PALE in models/city.mjs, and by a fifth more, since its contrast was raised: once the town's rim is in view it is as dark as the land there; EARTH.level has the same two); so: how much is left to the mood's lights. Gives the way to the eye and how much of the look gets through the air. citySun: the sun on that ground
const CITY_LAND = EARTH.WATER + CITY_LIFT + `varying highp vec3 vAir, vHaze; uniform highp vec4 uGr; uniform highp vec3 uDusk; uniform highp float uFar;
// (lit: what the sun gives the face against level land, 1 there; up: how much of the sky it sees)
vec4 cityLand(vec3 p, float own, vec2 lit, out float so) {
  mat3 B = mat3(uDraw); vec3 n = vec3(0.0, 1.0, 0.0), V = normalize((uEyeC - uDraw[3].xyz) * B / dot(B[0], B[0]) - p);
  ${EARTH.LIGHT} ${EARTH.LAID} float r = max(own, uFar); vAir = mix(uDusk, (0.25 * lit.x * lSun + lit.y * lAmb) * vec3(0.44, 0.45, 0.48) * (1.0 - 0.22 * smoothstep(3.5, 4.0, uZ)), r); vHaze = lOver * r; so = 1.0 - r; return vec4(V, o);
}
float citySun() { return 7.14 * (max(uKey.y / length(uKey.xz), 0.30) + 0.75) + 3.70; }
// (how sharp a shadow's edge is by the picture's tangent: from far off a pixel holds roofs and streets, and takes their mean, no hard patch)
float cityEdge() { return mix(24.0, 10.0, smoothstep(3.05, 3.35, uZ)); }
// (against that: the light the picture was painted with, at ten; where the edge is sharper, half of it stays half)
float cityShade() { float e = cityEdge(); return 0.04386 * e * citySun() + 0.5 - 0.05 * e; }
`;
// Houses of a few pixels: their roofs wear the ground's own picture of them (vWorn.x: how much), in its light, so they rise out of it and sink into it
// unseen and glitter no more than it does; their windows and stains are gone into their mean by then (gone). Their walls, which that picture does not have,
// keep their own colour in that light, and as they rise each face takes its share of the sun. uSink: 1 where the rows end at the town's edge: they get lower outwards, unevenly. vWorn.y: what is left to the mood's lights;
// z: the picture's shade, against vKind.z. uTown: the finer of the ground's two pictures where all of the mesh lies in it; uWin: how it lies; uWear: how much
// softer it is read (0: not at all, no house is so far off any more), softer yet in a window under 600 pixels high
const CITY_UP = [4.05, 3.35], cityBorn = Z => { const t = Math.min(1, Math.max(0, (Z - CITY_UP[0]) / (CITY_UP[1] - CITY_UP[0]))); return t * t * (3 - 2 * t); };
// (while the houses and woods are still flat the ground lies up to 12 m of depth under them, or it would flicker through them; the park's ground with the town's (sets/park.js), or the two change places on the way: a ring round the park)
const cityUnder = (m, Z) => { const h = Z <= CITY_UP[0] ? 12 * (1 - cityBorn(Z)) : 0; m.polygonOffset = h > 0; m.polygonOffsetUnits = 14e4 * h / Math.pow(10, Z); };
const CITY_MOVE = CITY_LAND + `varying highp vec3 vWorn; varying highp vec2 vPic; uniform highp vec3 uWin; uniform highp float uWear, uSink;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  { vec2 g = p.xz * 15000.0; p.y *= 1.0 - uSink * 0.85 * smoothstep(2500.0, 4100.0, length(g) + 420.0 * sin(g.x * 0.0049 + 1.3 * sin(g.y * 0.0031)) + 330.0 * sin(g.y * 0.0083 + 0.6)); }
  float low = p.y * 15000.0, w = cityLift(p), k = vKind.x, dark = 1.0 - vBake.x, so; vec2 m = p.xz * 15000.0;
  float far = cityFar(w), gone = max(smoothstep(0.4, 1.1, w), smoothstep(3.0, 5.0, far));
  vKind.z = 7.14 * (max(uKey.y / length(uKey.xz), 0.30) - vBake.y * 2.75 + 0.75) + 0.5;
  vWorn = vec3(max(smoothstep(2.0, 4.8, w), smoothstep(7.0, 22.0, far)) * step(0.5, uWear) * step(k, 5.5), 1.0, 0.0);
  if (k > 5.5) {   // (the canal by the park has its own mesh: the river's water, CITY_GMOVE; vCol the shade under its walls, aUv metres along and across it)
    vKind.x = 3.0; vUv *= vec2(9.0, 23.0); vBake.z = 0.26 * (1.0 - smoothstep(0.8, 3.0, w)); n = vec3(0.0, 1.0, 0.0);
  } else if (k < 0.5 || k > 3.5 && k < 4.5) {
    vec2 z = k < 0.5 ? vec2(0.36, 0.27) : vec2(0.02, 0.24);
    vUv = (vUv * vec2(512.0, 256.0) - vec2(0.0, 1.0)) * z; float o = k < 0.5 ? 0.22 : 0.62; vKind.w = 1.0 / (z.y * w + 0.02); vBake.w = 0.5 + (k < 0.5 ? 0.25 : 0.42) * vKind.w; vKind.y *= 0.36; vKind.x = 0.0; vBake.y = 1.0 - gone; vBake.z = dark * (1.0 - gone); vCol.a = (4.0 * o * vKind.y + 0.19 * dark) * gone;   // (o: the glass's share of a wall; a: a wall's mean light, for far off: a wall of a pixel would blink)
    if (k > 3.5) vCol.rgb *= 0.7 + 0.006 * p.y * 15000.0;   // (glass: it takes the sky the higher up the more)
    vKind.y *= 1.0 - smoothstep(0.35, 0.75, w); vCol.rgb *= (1.0 - 0.72 * o * gone - 0.24 * smoothstep(0.5, 1.4, w)) * (1.0 - 0.6 * smoothstep(1.2, 3.2, w));   // (and a wall that is a thread of light by then is no brighter than its roof)
  } else {
    bool strip = k < 1.5 && vKind.y > 0.5; vKind.x = strip ? 4.0 : k > 4.5 ? 2.0 : 1.0; vCol.rgb *= strip ? vec3(1.20, 1.25, 1.12) : k > 4.5 ? vec3(3.3, 2.6, 2.8) : vec3(k > 2.5 ? 1.0 - 0.35 * smoothstep(2.0, 5.0, w) : 1.0);
    if (k > 2.5 && k < 3.5) vCol.rgb = mix(vCol.rgb, vec3(0.095, 0.100, 0.050), 0.8 * (1.0 - smoothstep(4.6, 6.0, low)) * smoothstep(0.9, 2.4, w));   // (low: metres up. A quay's wall and walk are threads by then: they go into the bank's own tone, or they crawl)
    vUv = strip ? vUv * vec2(2.0, 1.6842105) : m * (k > 4.5 ? 0.00390625 : 0.0041); if (strip) vBake.w = 1.4 * smoothstep(0.9, 2.9, w);   // (ridges and eaves a pixel wide are read softer, or they crawl)
   
    vCol.a = dot(vCol.rgb, vec3(0.5, 0.4, 0.1)) * (strip ? dark * 0.25 : k > 2.5 && k < 3.5 ? mix(vKind.y * (2.4 + 3.6 * exp2(-p.y * 330.0)), 0.6, vWorn.x) : k > 4.5 ? 0.0 : k > 1.5 ? dark * 0.6 : dark * 2.0);   // (the lit bands shine on as the picture's roads do)
  }
  if (uZ < 3.3 && k < 5.5) vCol.rgb = uGround.rgb + (vCol.rgb - uGround.rgb) / max(uBorn, 0.05);   // (what comes out of the ground starts in the ground's colour; what sinks back into it from Z 3.3 on keeps its own, for the painted ground there has the same roofs)
  vPic = p.xz * uWin.x + uWin.yz; vAir = uDusk; vHaze = vec3(0.0);
  if (k > 5.5 || vWorn.x > 0.0) {   // (one call of the land's light for the water and for the far houses: a driver writes it out as often as it stands here)
    bool wet = k > 5.5; float x = vWorn.x, wall = 1.0 - smoothstep(0.15, 0.5, n.y), f = clamp(dot(n, uKey) / max(uKey.y, 0.13), 0.0, 2.6), y = x * (1.0 - wall * (1.0 - smoothstep(1.5, 4.5, w)));
    vec4 V = cityLand(p, wet ? 0.0 : smoothstep(3000.0, 4800.0, length(m)), mix(vec2(1.0), vec2(mix(clamp(f, 0.42, 1.7), 0.12 + 0.75 * f, wall), 0.62 + 0.38 * n.y), wet ? 0.0 : uBorn * (k > 4.5 ? 0.6 : 1.0) * (1.0 - smoothstep(1.2, 3.6, w))), so);
    if (wet) {
      vec2 gl = d3Glint(V.xyz); vCol.rgb = vCol.rgb * d3Water(V.xyz, vec3(0.0, 1.0, 0.0), 1.0) * V.w + uAir * (1.0 - V.w) + uSun * vec3(1.0, 0.83, 0.56) * (0.66 * V.w * uGl.w * exp2(-dot(gl, gl)));   // (0.16: the picture's lanes in their mean)
      vCol.rgb = uGround.rgb + (vCol.rgb - uGround.rgb) / max(uBorn, 0.02);   // (what comes out of the ground starts in the ground's green: the water does not, it lies in the painted canal from the first)
      vAir = uDusk; vHaze = vec3(0.0);
    } else {
      n = normalize(mix(n, vec3(0.0, 1.0, 0.0), y)); vWorn = vec3(y, mix(1.0, so, x), cityEdge() * y); vAir = mix(uDusk, vAir, x); vHaze *= x; vKind.z = mix(vKind.z, cityShade(), y); vBake.x = mix(vBake.x, 0.93, y); if (vKind.x < 0.5 || k < 2.5) vCol.a *= 1.0 - x;
    }
  }
}`;
const CITY_BODY = `varying highp vec3 vAir, vHaze, vWorn; varying highp vec2 vPic; uniform sampler2D uPic, uTown, uRoof; uniform vec3 uLit; uniform highp float uWear; uniform highp vec3 uStreet;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = vec4(0.0), h = c; if (uWear > 0.5) c = texture2D(uTown, vPic, uWear);
  vec3 b = vec3(1.0); if (vKind.x > 3.5) b = texture2D(uRoof, vUv, vBake.w).rgb; else if (vKind.x > 1.5 && vKind.x < 2.5) b = texture2D(uPic, vUv).rgb;
  else { vec2 q = vUv; if (vKind.x < 0.5) q = floor(vUv * vec2(0.5, 1.0)) * 0.00390625 + s.wet * 0.7; h = textureLod(uNoise, q, 0.0); }
  if (vKind.x > 2.5 && vKind.x < 3.5) { s.sun = 0.0; s.glow = s.alb * (1.0 + vBake.z * (h.g + h.b - 1.0)); s.alb = vec3(0.0); }
  else if (vWorn.y < 0.999 || vWorn.x > 0.0) {
    s.alb = mix(s.alb * b, c.rgb, vWorn.x); s.sun = clamp(vKind.z - vWorn.z * c.a, 0.0, 1.0 + 0.25 * vWorn.x);
    s.glow = uLit * s.rough + s.alb * vAir * (uStreet + (1.0 - uStreet) * s.sun) + vHaze; s.alb *= vWorn.y;
  } else {
    s.sun = clamp(vKind.z, 0.0, 1.0); s.alb *= b;
    if (vKind.x < 0.5) {
      vec2 f = clamp(vBake.w - abs(fract(vUv) - 0.5) * vKind.w, 0.0, 1.0);
      float pane = f.x * f.y * vBake.y, foot = max(1.0 - 0.36 * vUv.y, 0.0);
      s.alb *= 1.0 - 0.72 * pane; s.glow = uLit * (step(1.0 - s.wet, h.a) * pane * h.b * 8.0 + foot * foot * vBake.z + s.rough);
    } else s.glow = uLit * s.rough;
    s.glow += s.alb * vAir;
  }
}
`;
// The ground: the painted picture; its alpha: under .08 water (0 its middle), from .14 on the tangent of the horizon towards the sun. A corner: vKind.z the sun before the picture's tangent is taken off, vBake.y times that (cityEdge), vBake.z how much softer the picture is read
const CITY_GMOVE = CITY_LAND + `varying highp vec4 vWater, vGl, vN2, vMix, vRag; varying highp vec3 vLow; uniform highp vec4 uOut; uniform highp vec3 uPi, uStreet;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vUv = vUv * uPi.x + uPi.yz; { float r = vKind.y, b = 5.0 * r * (1.0 - r); vRag = vec4(1.3 - 2.3 * r - 0.5 * b, b, 0.0, 0.0); }   // (into the park it goes in rags: more and more air, kind.y, by the fine grain)
  float w = cityLift(p); vKind.z = cityShade(); vBake.y = 0.26 * (1.0 - smoothstep(2.0, 6.0, w)); vBake.z = 0.3 * max(smoothstep(1.0, 3.0, w), smoothstep(4.0, 12.0, cityFar(w))) - 0.3 * smoothstep(9.0, 18.0, w); vKind.w = mix(12.0, 5.5, smoothstep(1.5, 4.0, w));   // (w: near by the bank is a line; far off a pixel is water by as much of it as is water, or a glinting river's edge would crawl)
  { float o = clamp(uOut.x - uOut.y * dot(p.xz, p.xz) + uOut.z * (sin(19.0 * p.x + 5.0 * p.z) + sin(23.0 * p.z - 7.0 * p.x)), 0.0, 1.0); vBake.w = o * o * (3.0 - 2.0 * o) * uOut.w; }
  // (the water is the region's river and the sea's, d3Water in globe.js: one river)
  vec4 V = cityLand(p, vCol.r, vec2(1.0), vBake.x); vWater = vec4(d3Water(V.xyz, vec3(0.0, 1.0, 0.0), 1.0) * V.w + uAir * (1.0 - V.w), p.z * 6.1); vRag.zw = d3Glint(V.xyz); vBake.z += 0.7 * min(abs(uGl.x), 1.0) * exp2(-0.4 * dot(vRag.zw, vRag.zw)); vRag.zw -= 0.5; vGl = vec4(uSun * vec3(1.0, 0.83, 0.56) * (0.29 * V.w * uGl.w), p.x * 6.1);
  vAir *= mix(vec3(1.0), vec3(1.55, 1.30, 1.65), vCol.g * smoothstep(3.6, 4.0, uZ)) * (1.0 - 0.45 * smoothstep(0.0, 0.3, vKind.y) * smoothstep(3.22, 3.02, uZ)); vLow = vAir * (1.0 - uStreet); vAir *= uStreet;   // (vAir: what the sky gives a place, vLow: what the sun adds. vCol.g: the painted grass round the park. From so far off that it is a ring of a few pixels it takes the town's own tone. vKind.y: inside the park's edge; once real crowns stand there the painted ones are the shade between them; any sooner, and the park has a rim)
  vN2 = vec4(dot(p.xz, vec2(0.8, 0.6)) * 8.6, dot(p.xz, vec2(-0.6, 0.8)) * 2.9, p.xz * 210.0); float k = 1.1 * smoothstep(2200.0, 4200.0, 15000.0 * length(p.xz)) * smoothstep(0.2, 0.7, w) * (1.0 - smoothstep(4.0, 7.0, w)); vMix = vec4(k, vBake.y, 1.0 - 0.5 * (k + vBake.y), 0.168 + 0.2277 * vKind.w); vBake.y = cityEdge();   // (out where no house of ours stands: lanes and trees finer than the picture, the land's tile)
}`;
// (vN2: where the lanes on the water and the fine grain are read; vMix: how much of the land's tile, which also ruffles the picture's edges where its texels are wide, of that grain, and what is left; its w: the water's edge)
const CITY_GROUND = `varying highp vec3 vAir, vHaze, vLow; varying highp vec4 vWater, vGl, vN2, vMix, vRag; uniform sampler2D uPic, uTile;
void d3Body(inout Surf s, vec3 L) {
  float t = texture2D(uTile, vec2(vGl.w, vWater.w)).r; vec4 c = texture2D(uPic, vUv + vMix.x * 0.0008 * (t - 0.5), vBake.z), h = texture2D(uNoise, c.a < 0.11 ? vN2.xy : vN2.zw); float k = clamp(vMix.w - vKind.w * c.a, 0.0, 1.0), sun = clamp(vKind.z - vBake.y * c.a, 0.0, 1.25); vec2 q = vRag.zw + h.rg;   // (one read of the noise: on the water its lanes, on land the grain. k: how much is water)
  c.rgb *= vMix.x * t + vMix.y * h.b + vMix.z; s.sun = sun; s.ao = 1.0;
  s.glow = mix(c.rgb * (vAir + vLow * sun) + vHaze, vWater.rgb * (0.72 + 0.54 * h.r) + vGl.rgb * (max(1.0 - 4.5 * c.a, 0.0) * exp2(2.8 * h.r + 0.2 - dot(q, q))), k);
  s.alb = c.rgb * (vBake.x * (1.0 - k));
  d3Hz.y *= vBake.w * clamp(vRag.x + vRag.y * h.b, 0.0, 1.0);
}
`;
// the blocks' index, left out of the file: each face is a fan of its own corners, as many as aKind.z says; the last two corners only stretch the box.
// And the ball round what is really there, for the frustum
function* cityFans(g) {
  const K = g.attributes.aKind.array, P = g.attributes.position.array, b = g.userData.box, n = K.length / 4 - 2, lo = [9, 9, 9], hi = [-9, -9, -9]; let m = 0, w = 0, k = 0;
  for (let i = 0; i < n; k++) { if (k % 8192 === 8191) yield; const c = K[4 * i + 2]; m += c - 2; i += c; } yield;
  const id = new (n > 65535 ? Uint32Array : Uint16Array)(3 * m);
  for (let i = 0; i < n; k++) { if (k % 4096 === 4095) yield; const c = K[4 * i + 2]; for (let q = 1; q + 1 < c; q++) { id[w++] = i; id[w++] = i + q; id[w++] = i + q + 1; } i += c; }
  for (let i = 0; i < 3 * n; i++) { if (i % 24576 === 24575) yield; const v = P[i] / 65535, q = i % 3; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; }
  g.setIndex(new THREE.BufferAttribute(id, 1)); g.userData.tris = m;
  const e = b[1], v = q => b[0][q] + (lo[q] + hi[q]) / 2 * e[q]; g.userData.reach = [lo, hi].map(L => L.map((v, q) => b[0][q] + v * e[q])); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(v(0), v(1), v(2)), Math.hypot(...[0, 1, 2].map(q => (hi[q] - lo[q]) * e[q])) / 2 + 60 / CITY_U); return g;
}
// the landmarks' triangles sorted: first those that lie whole in the finer of the ground's two pictures, then the others; -> how many indices the first are
const CITY_FINE = [-650, 350, 2400];
function* cityParted(g) {
  const I = g.index.array, A = g.attributes.position, b = g.userData.box, n = A.count, fine = new Uint8Array(n), id = new I.constructor(I.length); let w = 0, cut = 0;
  const P = A.array, near = (i, q) => Math.abs((b[0][2 * q] + P[A.itemSize * i + 2 * q] / 65535 * b[1][2 * q]) * CITY_U - CITY_FINE[q]) < CITY_FINE[2] - 12;
  for (let i = 0; i < n; i++) { if (i % 8192 === 8191) yield; fine[i] = near(i, 0) && near(i, 1) ? 1 : 0; } yield;
  for (const k of [1, 0]) { for (let i = 0; i < I.length; i += 3) { if (i % 24576 === 24573) yield; if ((fine[I[i]] & fine[I[i + 1]] & fine[I[i + 2]]) === k) { id[w++] = I[i]; id[w++] = I[i + 1]; id[w++] = I[i + 2]; } } if (k) cut = w; yield; }
  g.setIndex(new THREE.BufferAttribute(id, 1)); return cut;
}
// a mesh of the file, in the set's units
function cityGeo(name) {
  const g = FORMS.geo(name), b = g.userData.box; if (g.userData.laid) return g; g.userData.laid = true;
  g.userData.box = [0, 1].map(i => b[i].map(v => v / CITY_U)); g.boundingSphere.center.divideScalar(CITY_U); g.boundingSphere.radius /= CITY_U; return g;
}
SETS.city = function (K) {
  const set = K.newSet('city'), Lkey = DIVE_LKEY.city, L = ZL(Lkey), U = ZF(Lkey) / 2, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, P = [];
  const zAt = r => Math.log10(2 * r / DIVE.air), FINE = 3.0, UP = CITY_UP, DOWN = [2.92, 2.62], AWAY = [3.32, 3.04], OUT = [3.55, 3.35], LAST = [2.98, 2.72], SKYLINE = 1.95, high = { value: null }, HAND = REGION_CITY.from;
  // the ground's height out to 8 km, one picture of 96 x 96, read by every corner
  const heights = function* () { const n = 96, d = new Uint8Array(4 * n * n); for (let j = 0; j < n; j++, yield) for (let i = 0; i < n; i++) { const e = ((i + .5) / n - .5) * 16500, s = ((j + .5) / n - .5) * 16500; d[4 * (j * n + i)] = Math.max(0, Math.min(255, Math.round(255 * PL.ground(e, -s) / 400))); d[4 * (j * n + i) + 3] = 255; } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; t.name = 'city heights'; return t; };
  function add(name, geo, mat, o) { const m = new THREE.Mesh(geo, mat), f = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]); m.name = name; m.position.set(-f[0] / U, (diveFoot() + (o.up || 0)) / U, -f[2] / U); m.visible = false; m.renderOrder = o.order || 0; m.frustumCulled = !!o.cull; set.group.add(m); set.mats.push(mat); set.prime.push(geo); P.push(Object.assign({ name, mesh: m, mat, geo }, o)); }
  // the lit windows' colour now
  const uLit = { value: new THREE.Vector3() }, uDusk = { value: new THREE.Vector3() }, uFar = { value: 0 }, uStreet = { value: new THREE.Vector3(1, 1, 1) }, uWear = { value: 0 };
  // how much of the painted ground is there: whole out to REGION_CITY.fade[0], nothing from fade[1] on, its edge wavy; w: how far it has come in over the land
  const FADE = REGION_CITY.fade.map(r => (r / CITY_U) ** 2), uOut = { value: new THREE.Vector4(FADE[1] / (FADE[1] - FADE[0]), 1 / (FADE[1] - FADE[0]), .13, 1) };
  // (the sun is up over this town: no street lamp burns, a window here and there is lit, and only once one can tell a window)
  function light(Z) { EARTH.light(Z); const u = D3.u, l = .30 * sm(2.5, 3.0, Z) * (1 - sm(3.3, 3.7, Z)); uLit.value.set(l, .56 * l, .24 * l);
    // (uDusk: the light of the whole evening sky that the mood's two fills leave out of the streets)
    uFar.value = sm(2.95, 3.45, Z); EARTH.street(.90 * uFar.value, uStreet.value); uWear.value = Z > 2.4 ? .45 + .2 * sm(3.2, 3.4, Z) + .4 * sm(3.55, 3.95, Z) + .9 * Math.max(0, 1 - u.uPx.value / 300) : 0;
    uOut.value.w = Math.min(1, Math.max(0, (HAND - Z) / REGION_CITY.slow));
    const c = u.uKeyC.value, h = .8 + .5 * sm(3.5, 4.1, Z); uDusk.value.set((.06 * c.x + .11) * h, (.06 * c.y + .095) * h, (.06 * c.z + .06) * h); }
  // how much of an eye a disc of r metres fills that is seen from where you sit
  // (the shares below are of what is seen: the ground is drawn after the houses that stand on it)
  const disc = (r, Z) => Math.min(1, .063 * Math.pow(2 * r / Math.pow(10, Z), 2));
  // (the paint's middle and half its width in metres, models/city.mjs: C2 where the whole mesh is in it, else C1)
  const worn = geo => { const b = geo.userData.reach, C = [CITY_FINE, [0, 0, 5900]], i = b && [0, 1].every(q => Math.max(Math.abs(b[0][2 * q] * CITY_U - C[0][q]), Math.abs(b[1][2 * q] * CITY_U - C[0][q])) < C[0][2]) ? 0 : 1, [x, z, r] = C[i]; return { uWear, uTown: { value: FORMS.tex(i ? 'C1' : 'C2') }, uWin: { value: new THREE.Vector3(CITY_U / 2 / r, .5 - x / 2 / r, .5 - z / 2 / r) } }; };
  const solid = (geo, ground, dirt = [.20, .165, .135], sink = 0) => D3.mat('dry', { geo, pull: true, move: ground ? CITY_GMOVE : CITY_MOVE, body: ground ? CITY_GROUND : CITY_BODY, uniforms: Object.assign({ uHigh: high, uLit, uDusk, uFar, uStreet, uOut }, EARTH.some('uSun', 'uAmb', 'uAir', 'uEs', 'uGr', 'uGl', 'uHz', 'uPl', 'uSh', 'uReach'), ground ? null : Object.assign(worn(geo), { uSink: { value: sink } }), { uGround: { value: new THREE.Vector4(...dirt, 1) } }, { uPic: { value: FORMS.tex(ground || 'crowns') } }, ground ? null : { uRoof: { value: FORMS.tex('roofs') } }, ground ? { uTile: { value: FORMS.tex('earth.grain.r') }, uPi: { value: new THREE.Vector3(1, 0, 0) } } : null) });
  // (the ground goes over the land it lies on: a blend, its depth kept)
  const laid = (geo, pic) => { const m = EARTH.over(solid(geo, pic)); m.depthWrite = true; lay.push(m); return m; }, lay = [];
  const born = cityBorn, here = (p, Z) => Z <= (p.from === undefined ? 99 : p.from) && Z > p.to - (p.melt ? D3.meltW(Z) : 0), count = (p, Z) => Math.min(p.geo.drawRange.count, (p.geo.index ? p.geo.index.count : p.geo.attributes.position.count) - (p.first ? p.first(Z) : p.geo.drawRange.start));
  // (UP: the houses rise out of the picture of their own roofs as you come; OUT, DOWN: those of the outer and then the middle districts, by then a few
  // pixels high at the skyline, sink into it again and leave, two metres high still: flatter, and it would show through them in spots. LAST: the outer ones in the south, over which the seat hangs meanwhile)
  const built = function* () {
    high.value = yield* heights(); yield;
    for (const [n, from, to] of [['core', HAND, 3.95], ['ground', HAND, zAt(2300)]]) { const g = cityGeo('city.' + n); yield; add('ground', g, laid(g, 'C2'), { fine: true, up: n === 'core' ? -5 : .8, from, to, order: 8, share: Z => .08 * disc(2300, Z) }); yield; }
    { const h = cityGeo('city.land'); yield; add('ground', h, laid(h, 'C1'), { up: .8, from: HAND, to: zAt(2300), order: 8, share: Z => .24 * disc(8000, Z) }); yield; }
    for (const n of ['crowns', 'roofs']) { const t = FORMS.tex(n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; } FORMS.tex('roofs').anisotropy = 8;
    for (const [n, d] of [['mid0', DOWN], ['mid1', AWAY], ['mid2', AWAY], ['outer', OUT], ['south', LAST]]) { const g = yield* cityFans(cityGeo('city.' + n)); add(n, g, solid(g, null, undefined, 1), { from: UP[0], to: d[1], share: Z => .05 * disc(5000, Z), cull: d === LAST, born: Z => born(Z) * (1 - .88 * sm(d[0], d[1], Z)) }); yield; }
    for (let i = 0; FORMS.has('mesh', 'city.near' + i); i++) { const g = yield* cityFans(cityGeo('city.near' + i)); add('near ' + i, g, solid(g), { from: FINE, to: i ? 1.2 : 1.94, cull: true, share: .05, over: 1.25, melt: true }); yield; }
    { const c = yield* cityFans(cityGeo('city.coarse')); add('coarse', c, solid(c), { from: UP[0], to: FINE, share: Z => .15 * disc(3000, Z), born, melt: true }); yield; }
    // (landmarks, bridges, quays, the canal by the park, the ring's bands, hedges and woods: one mesh in two draws, those in the finer picture wearing it, until from the park they are but its skyline)
    { const g = cityGeo('city.marks'), n = yield* cityParted(g), s = new THREE.BufferGeometry(), o = { from: UP[0], born }, dirt = [.055, .085, .04], r = CITY_FINE[2], at = q => CITY_FINE[q] / CITY_U, b = g.userData.box;
      for (const k in g.attributes) s.setAttribute(k, g.attributes[k]); s.setIndex(g.index); s.setDrawRange(0, n); s.boundingSphere = g.boundingSphere;
      s.userData = { ...g.userData, reach: [[at(0) - .9 * r / CITY_U, 0, at(1) - .9 * r / CITY_U], [at(0) + .9 * r / CITY_U, 0, at(1) + .9 * r / CITY_U]] }; g.userData.reach = [b[0], b[0].map((v, q) => v + b[1][q])];
      add('sights', s, solid(s, null, dirt), { ...o, to: SKYLINE, share: Z => .02 * disc(4000, Z) }); yield; add('marks', g, solid(g, null, dirt), { ...o, to: .9, share: Z => .085 * disc(4000, Z), first: Z => (Z > SKYLINE ? n : 0) }); yield; }
  };
  return Object.assign(set, {
    L, Lkey, child: diveChild('city'), files: ['city'], far: 'C1', prime: [], labels: [],
    build() { P.length = 0; return built(); },
    drawn: Z => Z <= HAND && Z > zAt(480),
    update(S) { const Z = S.dz; light(Z); for (const p of P) { const on = p.mesh.visible = here(p, Z); if (!on) continue; if (p.born) p.mat.uniforms.uBorn.value = p.born(Z); if (p.first) p.geo.setDrawRange(p.first(Z), Infinity);
      // (from afar the middle wears the wide picture too, as the houses that rise out of it do: the same roofs in both, so nothing flickers between them)
      if (p.fine) { const u = p.mat.uniforms, far = Z > 3.72; u.uPic.value = FORMS.tex(far ? 'C1' : 'C2'); if (far) u.uPi.value.set(4800 / 11800, 2850 / 11800, 3850 / 11800); else u.uPi.value.set(1, 0, 0); }
      if (p.melt) D3.melt(p.mat, p.from === FINE ? FINE - Z : Infinity, p.to === FINE ? FINE - Z : -Infinity, D3.meltW(Z), 0);
        p.mesh.renderOrder = p.mat.userData.d3.melts ? p.from === FINE ? 8.7 : 8.6 : p.order || 0; }   // (while it melts it is drawn over the painted ground, which blends too)
      for (const m of lay) cityUnder(m, Z); },
    load(Z) { return P.filter(p => here(p, Z)).map(p => ({ family: p.mat.userData.d3.family, share: typeof p.share === 'function' ? p.share(Z) : p.share, over: p.over || 1.05, ops: D3.ops(p.mat).f, name: p.name })); },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!set.drawn(Z)) return c; for (const p of P) if (here(p, Z)) { c.draws++; c.tris += count(p, Z) / 3; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.city, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
