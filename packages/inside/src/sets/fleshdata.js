// The few numbers packages/muscle's sets ask that story for (its MUSCLE_DATA), said here so that its genes and networks (436 KB) need not come along: where its scenes hand over to each other, and the colours
// that mean something. Taken from packages/muscle/src/sets/data.js as they stand there; a wing made of that story's sets takes this file in place of that one. A file of helpers, not a set.
const MUSCLE_DATA = (() => {
  const FRONT = [0.866, 0, 0.5], SIDE = [-0.5, 0, 0.866];
  const join = {
    front: FRONT, side: SIDE,
    neck: { at: [-0.21, 0.80, -0.34], r: 0.26, out: [-0.12, -0.32, 0.94], view: [10, 36, 1.05, -0.21, 0.78, -0.32] },
    end: { at: [0.02, -0.065, 0.20], s: 0.25, from: [-0.62, 0.95, 0.10], view: [14, 16, 0.86, 0.02, -0.05, 0.20] },
    fibre: { at: [0.26, -0.17, 0.20], axis: [1, 0, 0], r: 0.105, half: 0.30, view: [30, 12, 0.86, 0.26, -0.17, 0.20] },
    thread: { at: [0, 0.28, 0], axis: [1, 0, 0], half: 1.05, r: 0.035, view: [6, 8, 2.9, 0, 0.05, 0] },
    stripes: { at: [0, 0, 0], axis: [1, 0, 0], r: 0.30, half: 1.0, pitch: 0.2, view: [8, 10, 3.3, 0, 0, 0] },
    home: { at: [0.0, 0.16, -0.32], s: 0.19, yaw: 60, view: [4, 8, 3.5, 0, 0.16, 0], fit: [0, 0, 0.55, 0.05, 0, 0] },
    disc: { at: [0, 0, 0], r: 0.86, normal: [0, 0, 1], view: [0, 6, 3.3, 0, 0, 0], fit: [0, 0, 0.35, 0, 0, 0] },
    rope: { at: [0, 0, 0], axis: [1, 0, 0], half: 0.95, r: 0.13, twist: 2.2, inner: 4, view: [0, 8, 3.0, 0, 0, 0], fit: [0, 0, 1.1, 0, 0, 0] },
    part: { muscle: { a: [-0.40, 0.44, 0.44], b: [-0.38, -0.30, 0.46], r: 0.075 }, heart: { a: [0.03, 0.42, 0.02], b: [0.01, -0.10, 0.06], r: 0.055 }, view: [2, 6, 3.2, -0.06, 0.12, 0], fit: [0, 0, 0.55, 0.05, 0, 0] },
    biceps: { a: [-0.35, 0.36, 0.10], b: [-0.34, -0.26, 0.10], r: 0.085 },
    heart: { a: [0.02, 0.26, -0.30], b: [0.0, 0.04, -0.30], r: 0.10 },
  };

  return { join, colours: { titin: '#f2b84b', nerve: '#cfe9ff', messenger: '#8ef0c0', calcium: '#b9a2ff', muscle: '#e0564a', heart: '#e0564a', walker: '#fff3dc', places: ['#8fd3ff', '#8fd3ff', '#8fd3ff', '#e0564a', '#e0564a'] }, prep: () => true };
})();
