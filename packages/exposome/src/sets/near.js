// Close up (v239, changed 3 December 2026): what a near view costs a Quest 3, and what this story does about it. Its
// graphics chip pays for every pixel a see-through layer covers, and a scene three times nearer covers about three times
// the pixels: the cell with its threads ran at 9.8 ms a frame (37 frames missed of 1,200) with the head a third of the
// way in, at 8.33 from the story's own distance (docs/agents/stories.md, "Frame time in a headset"). Until v267 threads
// thinned out from the story's distance in (since v239: down to 30 % close up, the kept ones as much brighter) and the
// cloud faded everything within 0.35 m of the head. The owner, 3 December 2026 ("i want to see the networks up close"): both
// are gone. Every network is drawn whole however near you come, each thread as bright as from the story's distance; the
// cost is frame time close up (a Quest 3 held 120 Hz in the bench's near and inside views that day, its graphics chip
// busy 75 % where it had been 47: docs/agents/stories.md, "Frame time in a headset").
// What stays, none of it hangs on the distance:
//  - points grow more slowly: nearer than NEAR.pt a point grows as the square root of how much nearer it is, not in full
//    (its pixels as the distance, not as its square); it never shrinks or fades as you come closer;
//  - a closed skin seen from outside draws its near side only, with the alpha its two sides gave together (sets/cell.js);
//  - the shares below (thinLines, the cloud's SHELF_KEEP, the many substances' sample): the same from every distance.
// All of it reads only the view (modelViewMatrix) or the params: nothing per frame in script, and a seek changes nothing.
// (dis: the interactome's disease dots, few and each a disease, so read up close: they grow as the distance to the power
// 0.25 nearer than NEAR.pt, not 0.5, and what they lose in area they win back in brightness, up to full: alpha costs no
// pixels, and the near view keeps its warm salmon dots rather than turning blue-white; review of v239)
const NEAR = { pt: 2.8, dis: 0.25 };
// GLSL for a set's vertex shaders (K.points' head): a point's size held from NEAR.pt in (a headset's world scale taken out)
const NEAR_GLSL = `
float nearPtE(float px, vec4 mv, float e) { return max(1.5, px * pow(clamp(-mv.z / (${NEAR.pt.toFixed(2)} * length(modelViewMatrix[0].xyz)), 0.0, 1.0), e)); }
float nearPt(float px, vec4 mv) { return nearPtE(px, mv, 0.5); }
`;
// the vertex code that holds a K.points material's size (gl_PointSize, at view position mv) from NEAR.pt in, as the
// distance to the power e, and wins back what the point loses in area as brightness, at most cap times (alpha costs no
// pixels: the interactome's warm hubs and salmon disease dots keep their light up close; review of v239)
const nearPtLit = (mv, e = 0.5, cap = 2) => `
  float p0_ = gl_PointSize; gl_PointSize = nearPtE(p0_, ${mv}, ${e.toFixed(2)}); vA *= min(${cap.toFixed(2)}, p0_ * p0_ / (gl_PointSize * gl_PointSize));`;
// Fill from a faint layer (v241): a Quest 3 pays for every fragment a line rasterises, also one at alpha 0 that the
// fragment shader discards, and a layer dimmed by a param costs what it cost at full. So
//  - a K.lines segment not yet revealed (its start's aT past uReveal: the whole segment is discarded) is moved off the
//    screen in the vertex shader (aT0: the smaller aT of its two ends, revealCut), the same look;
//  - threads a param dims are thinned (thinLines), the kept ones as much brighter, the same light summed, fewer threads:
//    the substance's threads while many show, a share as large as the dimming, at full light; the interactome's
//    contacts (ppi_links), a share of its square root, each as bright as its square root (sets/ppi.js).
// (v241 counts, line pixels over a Quest 3 eye, 2064 x 2208 at 96 degrees, from the story's views: the contacts 0.92
// layers in the cell, 0.83 sorted, at any ppi_links, now 0.46 at full, 0.28 at 0.45, 0.21 at 0.25; the many substances'
// threads 0.81 over the substance's 0.34, now 0.40 over 0.09. The cell's threads that held 8.33 ms were 0.47.)
// (a headset A/B, developer only: window.__exposomeDev = { old: true } draws these layers with none of their shares,
// every thread at its own light and the segments not yet revealed rasterised: as before v241 (and v249's shelves in
// sets/cloud.js), less v239's thinning by distance, which is gone for everyone since 3 December 2026. Honoured only
// while developer mode or the bench is on (the shell's HOST.dev.on(), HOST.bench.on(), as the muscle story's tower), or in
// the set's harness (no shell); each set's update copies it into uThinOff, which every material below shares: THIN in its
// uniforms, THIN_GLSL in its head. This device only, never in collab.state())
const THIN = { uThinOff: { value: 0 } }, THIN_GLSL = 'uniform float uThinOff;\n';
const thinDevOk = () => { try { return typeof HOST === 'undefined' || !!((HOST.dev && HOST.dev.on && HOST.dev.on()) || (HOST.bench && HOST.bench.on && HOST.bench.on())); } catch (e) { return false; } };
const thinOff = () => { try { return typeof window !== 'undefined' && window.__exposomeDev && typeof window.__exposomeDev === 'object' && window.__exposomeDev.old && thinDevOk() ? 1 : 0; } catch (e) { return 0; } };
const REVEAL_CUT = ' if (aT0 > uReveal + 0.0001 && uThinOff < 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; }';
// (sets or refreshes aT0 for the first nv vertices of a K.lines geometry, from its aT, segment by segment)
function revealCut(K, geo, nv) {
  const T = geo.attributes.aT.array;
  let A = geo.attributes.aT0;
  if (!A) { A = new K.THREE.BufferAttribute(new Float32Array(T.length), 1); geo.setAttribute('aT0', A); }
  const a = A.array, m = Math.min(nv === undefined ? T.length : nv, T.length);
  for (let v = 0; v + 1 < m; v += 2) a[v] = a[v + 1] = Math.min(T[v], T[v + 1]);
  A.needsUpdate = true;
}
// the vertex code that thins a K.lines material by a share (GLSL, 0..1), the same from every distance: a thread is kept
// while its aKeep is under the share, and the kept ones are divided by lift (GLSL: what of the share they win back as
// light, and any dimming the code after this multiplies in again); with uThinOff, the share and lift are 1 (every thread)
const thinLines = (share, lift = '1.0') => `
  float ks_ = uThinOff > 0.5 ? 1.0 : clamp(${share}, 0.0, 1.0), kl_ = uThinOff > 0.5 ? 1.0 : (${lift});
  if (aKeep >= ks_) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; } else if (aKeep >= 0.0) vA /= kl_;`;
// a geometry's aKeep: one number per thread (below 0: always drawn, as it is), every vertex of its segs segments
// (2 * segs) alike, spread evenly in 0..1 whatever the threads' order (a golden-ratio sequence): any share kept is an even
// sample
function keepAttr(K, geo, nThreads, segs) {
  const a = new Float32Array(Math.max(1, nThreads * segs * 2));
  for (let t = 0; t < nThreads; t++) { const v = (t * 0.6180339887 + 0.31) % 1; a.fill(v, 2 * segs * t, 2 * segs * (t + 1)); }
  geo.setAttribute('aKeep', new K.THREE.BufferAttribute(a, 1));
  return a;
}
