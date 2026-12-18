// Where the pretend headsets stand (the modularity review's tools-1, plan row MR, row 2): the seat rule and both suites'
// tables, as data. AGENTS.md, "Testing", keeps the rule; this file holds it.
//   import { XR_SEATS, SPOTS } from './lib/seats.mjs';
// The rule (the owner, 27 November 2026, after a headset fault no test saw because every pretend headset stood at the
// origin facing -z: "put the test headsets about 180 cm in each direction around origin so that we catch things like this
// in future runs"): every pretend headset stands about 1.8 m off its session's origin in x and z, its head 1.6 m up,
// turned by a yaw that is no multiple of 90 degrees, its controllers moving with it; each device in a test at a seat of
// its own, so two headsets stand apart. Checks compute what they expect from that pose (the smoke test's
// window.__xrSeat, collab's ownPose), never from the origin; a headset at the origin ({ xrSeat: 'origin' } in the smoke
// test, { origin: true } in collab) only where a check truly needs it, saying why where it is asked.
// Change no number here without running the checks that read them: the two tables differ (their yaws are not the same
// angles), and each suite's checks were written against its own.

// The smoke test's seats: [x, z, yaw in degrees] of the head in the session's 'local' space. A browser context takes the
// next one in turn (browser.newContext in tools/smoke/head.mjs; XR_SEAT in tools/lib/fakexr.mjs puts it in the page);
// tools/audio.mjs's pretend headset stands at the first
// (yaws 37, -128, 143 and -52 degrees; collab's SPOTS below are about 34, -132, 115 and -52: not the same angles)
export const XR_SEATS = [[1.8, 1.8, 37], [-1.8, 1.8, -128], [1.8, -1.8, 143], [-1.8, -1.8, -52]];
// the room test's spots (tools/collab/kit.mjs): [x, z, yaw in radians] of the head in its first session's 'local' space. Each pretend device (a
// browser context) takes the next one in turn; its own spaces are moved in the pretend room so its head stands there
// (xrInstall in tools/collab/kit.mjs says how)
// (yaws 0.6, -2.3, 2.0 and -0.9 radians: about 34, -132, 115 and -52 degrees, beside the smoke test's 37, -128, 143, -52)
export const SPOTS = [[1.8, 1.8, 0.6], [-1.8, 1.8, -2.3], [1.8, -1.8, 2.0], [-1.8, -1.8, -0.9]];
