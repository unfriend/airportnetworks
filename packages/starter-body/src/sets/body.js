// The body template's set: a body on the shared parts (tools/engine/e2_scene.js's bodySet; tools/engine/SPEC.md, "The body
// (S3)"): the LBI tour's standing figure as a total-body PET scan, with micro's organ models inside it, each where it lies,
// its organs the data's (sets/data.js, STARTER_BODY_DATA.organs: each one of BODYK's, placed by anatomy). Its options: spot (where
// an organ brought out stands, in front of the chest), focusR (its radius there) and, unsaid here, scan (false: the organs
// alone) and ghost (a ghost organ's alpha). Seekable: body_pet (the tracer: 0 just injected, 1 the steady scan), body_scan
// (the scan's strength, 0 to 1), body_org (the organs shown in the list's order, each easing in over one: 0 none, the
// list's length all), body_names (their names, 0 to 1), body_sys (one body system alone, BODYK.SYSTEMS' number, -1 none: a
// step param), body_sel (an organ selected, its number in the list, -1 none: a step param), body_focus (the selected organ
// brought out to the spot, 0 to 1) and body_turn (it turned, degrees). Its anchors: centre, head, feet, chest, belly,
// injection, aorta (the figure's point on the arch), spot, sel, and each organ as organ:<key> and as its key where that
// is free (all but the aorta: organ:aorta); its views default and side (the whole figure), torso and organ (the
// spot). Explore mode's Body tab drives body_sys, body_sel, body_scan and body_focus through the fields of XDEF
// (engine/e4_explore.js)
const BODY = { organs: STARTER_BODY_DATA.organs, spot: [0, 0.25, 0.42], focusR: 0.22 };
SETS.body = K => bodySet(K, BODY, 'body');
SETS.body.prep = ms => bodyPrep(BODY, ms);   // the figure's points and the organs' models made a slice at a time in the load's steps
