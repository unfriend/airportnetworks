// The light and the materials (FX; src/SPEC.md, section 4): the film layer's (fxLight; tools/engine/SPEC.md, "The film layer", says what each maker takes), nothing changed: one studio for the whole story,
// a dark backdrop, and beads, threads, glows, solids and glass over it. A helpers file, not a set.
const FX = fxLight();
if (typeof module !== 'undefined') module.exports = { FX };
