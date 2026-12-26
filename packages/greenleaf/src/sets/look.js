// The story's light and materials (FX): the film layer's studio, its things cut and melted from scale to scale (tools/engine/SPEC.md, "The film layer"). A file of helpers, not a set.
// CHANGE: only where your light differs, as an option of fxLight; how light or dark a scene is, and its colours behind, is the scene's own (its mood, and FX.of(set).gain and .fog).
const FX = fxLight({ cuts: FXMELT });
function lookMore(o, xr) { if (!xr) o.back *= GL.fit; }   // (a small page stands further off: the haze steps back with it, or it would swallow the picture)
