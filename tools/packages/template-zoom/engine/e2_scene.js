//#extend -updateSets~2
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the parts of the zoom's levels and of the zoom: the Earth as a set (globeOptions, globeSet, globePrep, from
// @globe-look), the body (@body), the cell (@cell), the proteins (@prot, BALLD dropped: @cell has it) and the zoom that holds
// them (@zoom: tools/engine/SPEC.md, "The zoom across scales (S4)"). The levels themselves, their options (the globe's GLOBE
// among them), their sizes and where each sits, are sets/zoom.js's, so the set harness draws the zoom alone. The sets are
// updated by updateSets~3 in place of the default's updateSets~2 (dropped on the first line): a hidden set builds by turns
// and is sent to the card one thing a frame (buildTurn, primeCheck, primeStep: @zoom brings them), the zoom's levels with it
//#use @globe-look
//#use globeSet globePrep
//#use @body
//#use @cell
//#use @prot -BALLD
//#use @zoom
//#use updateSets~3
