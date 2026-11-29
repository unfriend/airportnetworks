// Fill when close (v239): what keeps a Quest 3 at 120 Hz when the head comes near a scene. Its graphics chip pays for
// every pixel a see-through layer covers, and a scene three times nearer covers about three times the pixels: the cell
// with its threads ran at 9.8 ms a frame (37 frames missed of 1,200) with the head a third of the way in, at 8.33 from
// the story's own distance (docs/agents/stories.md, "Frame time in a headset"). So, from the story's distance in,
//  - threads thin out: a thread is kept while its own number (aKeep, 0..1, fixed per thread) is under the share kept,
//    the view distance over NEAR.line or NEAR.cell (in the set's units), at least NEAR.lo; the kept ones brighten by as much, so the
//    sum of light stays the same and the pixels drawn stay about what they were at that distance;
//  - points grow more slowly: nearer than NEAR.pt a point grows as the square root of how much nearer it is, not in full
//    (its pixels as the distance, not as its square);
//  - a closed skin seen from outside draws its near side only, with the alpha its two sides gave together (sets/cell.js).
// All of it reads only the view (modelViewMatrix): nothing per frame in script, and a seek changes nothing.
// (line: about the bench's fixed view, so every thread is drawn from the story's own distance and the counts printed hold
// there; cell: the cell's threads (a substance's, and the many substances' sample) from a little further, 5.5, so about
// 0.8 of them from the story's distance, where they bundle in a few hundred layers: their labels say "at most")
// (dis: the interactome's disease dots, few and each a disease, so read up close: they grow as the distance to the power
// 0.25 nearer than NEAR.pt, not 0.5, and what they lose in area they win back in brightness, up to full: alpha costs no
// pixels, and the near view keeps its warm salmon dots rather than turning blue-white; review of v239)
const NEAR = { line: 4.2, cell: 5.5, lo: 0.3, pt: 2.8, dis: 0.25 };
// GLSL for a set's vertex shaders (K.points' and K.lines' head): the view's distance from the object's own origin in its
// own units (a headset's world scale taken out), the share of threads kept there, and a point's size held from NEAR.pt in
const NEAR_GLSL = `
float nearD() { return length((modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz) / length(modelViewMatrix[0].xyz); }
float nearKeep(float ref) { return clamp(nearD() / ref, ${NEAR.lo.toFixed(2)}, 1.0); }
float nearPtE(float px, vec4 mv, float e) { return max(1.5, px * pow(clamp(-mv.z / (${NEAR.pt.toFixed(2)} * length(modelViewMatrix[0].xyz)), 0.0, 1.0), e)); }
float nearPt(float px, vec4 mv) { return nearPtE(px, mv, 0.5); }
`;
// the vertex code that holds a K.points material's size (gl_PointSize, at view position mv) from NEAR.pt in, as the
// distance to the power e, and wins back what the point loses in area as brightness, at most cap times (alpha costs no
// pixels: the interactome's warm hubs and salmon disease dots keep their light up close; review of v239)
const nearPtLit = (mv, e = 0.5, cap = 2) => `
  float p0_ = gl_PointSize; gl_PointSize = nearPtE(p0_, ${mv}, ${e.toFixed(2)}); vA *= min(${cap.toFixed(2)}, p0_ * p0_ / (gl_PointSize * gl_PointSize));`;
// the vertex code that thins a K.lines material (aKeep: the thread's own number, the same at both ends of each segment;
// ref: the distance in the set's units from which every thread is drawn; gain: GLSL, how much of the light lost the kept
// ones win back, 1 all of it, 0.5 as the square root: for threads that are only a background, whose full light would
// outshine what the chapter shows)
const nearLines = (ref = NEAR.line, gain = '1.0') => `
  float kp_ = nearKeep(${ref.toFixed(2)});
  if (aKeep >= kp_) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; } else if (aKeep >= 0.0) vA /= pow(kp_, ${gain});`;
// a geometry's aKeep: one number per thread (below 0: always drawn, as it is), every vertex of its segs segments
// (2 * segs) alike, spread evenly in 0..1 whatever the threads' order (a golden-ratio sequence): any share kept is an even
// sample
function nearKeepAttr(K, geo, nThreads, segs) {
  const a = new Float32Array(Math.max(1, nThreads * segs * 2));
  for (let t = 0; t < nThreads; t++) { const v = (t * 0.6180339887 + 0.31) % 1; a.fill(v, 2 * segs * t, 2 * segs * (t + 1)); }
  geo.setAttribute('aKeep', new K.THREE.BufferAttribute(a, 1));
  return a;
}
