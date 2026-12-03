08:20 dive-lob started; plans in dive-lob/plans (mk0 disc.json); waiting on gate (closed)
08:30 disc job 20261203-082143-chya done (on show: body,liver to ~128; lobule rooms RF; nucleus/chromatin groups from 145). sending p139 first
p139 job 20261203-082649-3ntb queued; p128 queued after
p139 3ntb done, read -> r-3ntb.txt
p128 6wr6 done -> r-6wr6.txt
09:00 queued fill139 dm9n, p150 njwd, lod139 tkqa. p139 3ntb: faces -8.2 (vsync clamp 8.34), lobule -8.22, rooms -3.51, bg -0.2, lod .06 -1.1/.25 +.86, ceiling 8.34 GPU43%, dx 0, mito 0; p128 6wr6: faces/lobule -6.3, body+liver -3.68, rooms -.29
09:25 fill dm9n: fov story 16.6 / 0 32.2 / 1 15.6; p150 njwd read; lod tkqa 0 -3.04 .03 -1.88; no spread >0.3. next: pics job
10:23 pics job queued (headset on v270 now)
10:36 pics job 20261203-103416-cpjj done on fp ae5c01fa/v270 (guard check-fp.js)
10:40 analyst: harness bundle built to dive-lob/bundle.js (no tree change)
10:44 probe.mjs (harness, instrumented copies in page): s139 face 55% room 45% of view; face warp0 90%, mitoLoop 62%, hash 30/px, noise 3.1/px (2 of them dlWarp)
10:46 variants.mjs: s139 warp/oct/mito exact (0 px diff); swiftshader all3 64->48 ms, mitoOff 48, all3+mitoOff 33, flat 4
10:50 variants-all.out: all3 (warp,oct,mito-prune) exact 0px at 136-155, swiftshader -17..-32%; mitoOff -30%; NOTE Adreno waves: per-pixel prune of mito neighbours saves ~nothing (divergent) -> plan uses fixed 2x2 neighbourhood. next: breakdown + lod calibration (variants2.mjs)
10:50 analyst: sending peek job (plans/peek.json)
10:52 peek job 20261203-105055-5kex done (v270 ae5c01fa): headLow false, fmN, uPxl 439/1113.7/2634.5/5199.7 at 133/139/145/150, uPx 316.8, viewH 1760 = harness probe's values
10:54 variants2.out (139,150,141): mito22 (fixed 2x2) 0 px diff, sw -24..-30%; all3b (warp,oct,mito22) 0 px, sw 124->75 / 120->75 / 111->73; lod sw savings 1.7-3.4x headset's -> calibrate. Checking exactness at more seconds.
10:57 exact.out/exact3.out: mito22 in the 3x3 loop's order: 0 px at 126-134,138-160; 1/255 on 2-4 px at 135-137 (AA fringe, bound <=3/255). Report next. Only headset job sent: 20261203-105055-5kex (peek).

## Builder (S1-S3, C1-C3), started 11:03Z
- gate open; headset idle on v270; no overlay holds
