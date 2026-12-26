// The light and the materials (FX; SPEC.md, section 4): the film layer's (fxLight; tools/engine/SPEC.md, "The film layer", says what each maker takes) with
// its cuts (FXMELT): this story goes from scale to scale, so its things melt in over what is there, are cut with a clean edge and leave the headset's text panel free. A helpers file, not a set.
const FX = fxLight({ cuts: FXMELT });
if (typeof module !== 'undefined') module.exports = { FX };
