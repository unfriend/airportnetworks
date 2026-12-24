// Where the city's own wood (its cloth of crowns: sets/city.js, models/city.mjs, canopy) goes on past the park's edge: cells of 20 m, 130 by 130 about the spot,
// from the south-west corner eastwards and row by row northwards; runs of no and yes by turns, in base 36. Read once out of data/city.bin (the mesh
// city.marks, its triangles of leaves); after the city's wood has moved it is to be read again.
// covered(e, n): whether the place, metres east and north of the spot, lies under that cloth
const RUNS = `
20 8 8 i 2o 9 8 h 2p 8 8 h 2q 6 9 h 15 4 1i 3 c h x 2 7 1 1j 4 6 4 2 f y 4 1p 4 8 2 2 e 9 2 o 5 1m 1 12 5 n 6 1l 1 9 1 q 8 m 6 1t 2 3 3 k a l 7 1q 1 c 2 2 1 9 e k 7 a 1 17 1 6 1 i 7 1 f k 8
7 5 15 1 5 1 r g k 7 7 4 16 1 w h j 1 1 7 7 3 1b 1 r l e 1 1 7 2 1 6 1 1c 1 r m h 5 1g 2 x l g 1 1 3 4 1 1b 3 u o f 1 1 3 1h 3 n v g 1 9 1 1a 3 j z g 1 1 1 9 1 19 3 g 15 d 1 1 1 7 1 19 3 g
16 e 1 a 1 m 1 j 4 3 1 b b 2 u g 1 7 1 n 1 j 3 4 1 c 9 4 t f 1 1 1 8 1 14 4 4 1 c 8 5 t g 1 8 1 15 3 5 1 d 7 5 t i 1 8 1 12 4 d 2 6 13 h 1 1 1 6 2 11 5 4 1 8 2 7 12 i 1 7 2 10 5 5 1 k z i 1
1 1 6 1 z 4 6 1 7 2 2 1 a y k 1 13 6 t z k 1 11 6 v z 1j 5 j 5 a 10 j 1 w 8 i 7 8 11 j 1 w 2 n 7 f 2 2 q k 1 1 1 5 1 m 2 j 1 4 5 n o n 1 5 1 l 1 n 1 3 3 p n n 1 5 1 j 1 i 1 5 4 t k 4 1 k 1 a
1 e 1 1n i 4 2 k 1 1 1 2c g 4 3 k 1 1 1 2d e 2 6 e 6 2g b 4 7 6 2 2s a 4 8 4 1 2w 6 4 b 1 2 30 3 4 c 39 d 38 e 19 1 1v h 19 1 1u i a 1 w 2 1v i a 1 o 2 4 4 1v i a 1 o 1 5 1 1y i 15 2 1x i 35
h g 3 2n g 36 g 1 1 11 1 22 g 1 2 y 4 21 g 1 3 o 3 2 8 21 g 2 1 d 1 a d 22 g f 3 8 d 23 g f 3 7 d 24 g g 1 7 e 23 h g 1 7 8 28 i p 6 29 i q 5 29 i q 5 29 i q 7 27 i s 8 23 j t 7 22 7 8 5 t 8
21 5 19 7 21 5 1a 6 21 3 1c 6 21 3 1d 5 20 4 1e 4 1z 5 1f 3 20 3 1g 3 3k 1 66 2 3j 3 11 2 1z 1 f 4 11 2 2f 2 13 2 1w 1 1m 3 1m 3 6 2 1j 7 1j d 1i 8 1j c e 1 13 6 1 2 1d 3 4 3 l 2 13 6 3 3 1a
4 q 4 2 1 10 5 2 4 19 1 1 1 5 1 n 3 6 1 w 4 2 6 18 1 7 2 n 2 4 3 x 1 6 3 3 1 1d 2 k 2 6 4 19 2 12 2 9 2 j 5 3 4 1a 3 13 2 6 2 j 7 2 5 s 2 f 3 13 3 1 6 i f t 1 1p 5 i 6 1 9 2d 2 3 6 i 4 3 9
2d 1 4 5 7 2 a 4 3 5 9 1 1m 2 n 5 5 b 3 5 3 4 9 3 1l 2 n 5 7 8 4 7 1 3 8 6 x 6 i 1 d 2 8 4 9 6 6 8 3 1 5 8 w 6 w 2 9 2 a 5 7 8 8 9 9 1 m 5 r 1 9 1 c 1 5 4 7 8 9 9 9 1 n 3 r 3 k 6 1 3 7 8 a 8
7 2 1j 6 i 6 1 1 7 8 c 7 7 2 1k 5 j 5 9 7 d 7 x 5 x 3 g 4 c 3 e 8 w 5 w 5 g 2 6 1 7 1 f 8 2 2 s 5 y 2 1d 8 w 4 12 2 1a 9 v 5 13 3 18 9 u 6 12 2 1a 8 u 6 l 2 k 2 a 2 u 8 t 6 k 5 i 2 8 5 u 7 t
6 k 7 p 5 w 7 s 6 j a n 4 y 6 s 6 k c k 3 10 5 s 6 m b k 6 x 5 r 6 n c i 1 1 3 z 4 r 6 6 5 d c b 2 5 3 1v 5 7 6 d a b a 1w 5 4 9 5 2 8 7 b a 16 1 q 5 4 9 3 4 8 6 b a 1y 5 3 a 3 4 9 2 e 9 1z
5 3 b 1 4 a 2 e 8 20 4 4 4 4 7 7 1 3 2 e 8 20 4 4 2 7 6 7 1 2 3 e 7 22 3 e 5 5 1 2 5 f 1 2 2 23 3 3 3 7 6 7 5 2n 4 2 6 4 j 1i`;
// the open green between the park's edge and the houses, the quay and that cloth (up to 170 m out), the same way in cells of 10 m, 260 by 260: where the town's plan (city.mjs, landmask) has grass, trees
// or a green bank, off every road. The ground is painted with trees there, soft from near by; the park's own stand on them
const RIM = `
bke 2 73 3 74 4 2 1 6y a 6y a 6y a 6y b 6i 1 j 6 6h 4 6 1 a 6 6g 4 k 5 6e 5 k 5 6d 7 h 5 6f 8 g 1 6j 8 a 5 6i 1 2 8 a 3 6h 8 2 6 6 3 6h a 2 6 6 1 6h a 8 7 6g 1 2 a 8 5 6f s 6e s 6d e c 2 6e
d 6i 1 9 c 2c 1 44 1 1 1 a 9 6m 2 8 7 6z 6 2q 1 3y 1 9 7 6h 1 h 7 3f 1 3a 1 8 7 3c 6 38 2 b 3 3d 6 37 2 7 1 5 2 3c 6 37 2 7 2 3a 1 9 5 38 2 5 4 3b 1 4 7 39 1 6 5 3c 9 39 2 6 6 3c 8 39 1 6 8
3c 6 3a 1 7 7 3e 5 38 1 9 6 3f 5 37 1 6 2 2 5 3g 1 3h 3 2 4 6q 1 6 1 4 5 6p 1 7 2 4 3 6p 2 e 2 6q 1 6 1 8 2 6l 1 2 1 6 3 2 7 71 6 74 3 75 2 73 5 73 4 74 3 75 3 75 2 76 2 74 3 74 4 76 2 76 1
77 1 ed 2 76 1 75 3 75 2 74 3 75 3 75 2 76 2 6u d 6v d 6t e 6u e 6u e 6u d 6v d 44 1 2q d 43 2 2u 8 43 3 2u 8 43 3 30 2 42 2 32 2 42 2 32 2 76 2 41 1 77 1 76 2 2r 1 4e 2 2r 1 4e 2 2s 2 4c 2
2s 2 4b 3 2t 1 c 1 3y 3 36 1 3y 3 2u 1 b 1 3y 1 38 1 3x 2 38 2 76 2 3v 1 3a 2 3v 3 38 2 3u 4 38 3 3s 8 35 3 3r 9 33 5 3q a 33 5 3p c 33 5 3n d 33 5 3m e 33 5 3l f 33 6 3i j 36 1 3h g 2 2 36
2 3e i 2 1 37 2 3c h 2 1 3a 2 3a j 3d 3 37 i 2 1 3d 3 34 l 2 1 3d 4 31 3 6 c 4 1 3d 5 2x 6 6 c 4 1 3f 3 2u 5 q 2 3e 4 2r 7 46 4 2p 9 46 5 2m b 40 2 4 6 2j 1 6 7 8 1 3q 2 4 7 2h 2 6 7 3z 6 6
2 2f 3 8 7 3x 6 6 3 2d 4 8 7 3x 4 8 4 2b 3 2 2 2 a 3y 4 8 5 29 4 2 2 2 a 3w 4 c 5 25 6 2 e 3w 2 h 3 23 7 2 e 4 1 3o 3 5 3 b 1 2 2 20 i 40 1 8 1 b 1 2 3 1x b 4l 1 b 5 1t 6 4 3 4l 1 b 4 1s 8 4
3 4s 1 6 1 1r e 6s g 6q i 6n l 5h 2 10 3 3 k 5f 7 s 6 8 g 5f e j 7 g 4 5k h h 5 64 6 4 a h 3 n 1 5g 5 5 b h 2 u 1 59 5 6 8 16 2 5h 5 8 6 4 2 g 2 i 2 5 1 5b 4 c 3 4 3 h 2 i 2 5x 1 4 5 h 2 b 1
6 1 61 7 h 2 8 1 6a 8 72 7 73 6 j 2 6i 7 j 1 6i 7 71 5 75 3 6 1 70 1 abk`;
const read = (runs, N) => { const G = new Uint8Array(N * N); let at = 0, on = 0; for (const w of runs.trim().split(/\s+/)) { const k = parseInt(w, 36); if (on) G.fill(1, at, at + k); at += k; on = 1 - on; } return G; }, grids = [null, null];
const on = (k, e, n) => { const c = k ? 10 : 20, N = 2600 / c, G = grids[k] || (grids[k] = read(k ? RIM : RUNS, N)), i = Math.floor(e / c + N / 2), j = Math.floor(n / c + N / 2); return i >= 0 && j >= 0 && i < N && j < N && G[j * N + i] > 0; };
export const covered = (e, n) => on(0, e, n), rim = (e, n) => on(1, e, n);
