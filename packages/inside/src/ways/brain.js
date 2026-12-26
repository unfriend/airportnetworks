// The way into the brain (src/SPEC.md, section 9): from the folds over the left hand and arm area into the cortex, to one nerve cell, one thorn on it, its synapse and the receptors in its skin.
// The branch's frame: origin SITE on the brain's skin (models/br_site.json), +z level out of the head, +y up. The skin's own way out stands 50 degrees over the level there; the cortex is cut
// open from the skin down, and as we fall the view tips by 38 degrees until it looks level at that cut, 12 degrees from above. Places: micrometres of the block (sets/br.js).
{
  const B = (x, y, z = .3) => { const a = 40 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * 1e-6, (y * c - z * s) * 1e-6, (y * s + z * c) * 1e-6]; }, T = [110.1, -774.6];
  WAYS.brain = {
    hand: -1.0, opens: 'skull', turn: -93, face: 93, size: { w: .92, m: .95 },
    keys: [[-.7, [0, -.012, -.02], 8], [-1.0, [0, -.004, -.006], 9], [-1.5, B(0, -400), -4], [-2.2, B(20, -1050), -24], [-2.6, B(40, -1000), -28], [-3.2, B(60, -700), -28], [-3.7, B(40, -745), -28], [-4.2, B(88, -768), -28], [-4.7, B(...T), -28], [-7.7, B(...T), -28]],
    marks: [['brain', .16]], stops: {},
  };
}
