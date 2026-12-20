//#extend
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the network: its options (netSet, tools/engine/SPEC.md, "Network stories (V3)"): the network made from the data's
// seed (gen: netGen's options), its longest side in the set's units (scale), its look ('discs': spheres up to 2,000 nodes,
// discs past them; 'glow'), and the node card (card: true, beside the network while a node is selected; unsaid, no card).
// Others, each unsaid here: size ('degree': each node sized by its links; else its own size), color and label (columns its
// colours and names follow), anchors ({ <name>: a node's number }: label and sound anchors beside centre and hub); explore
// mode's Network tab starts from look, size, color and label (XDEF's firsts in engine/e4_explore.js)
const NET = { gen: EXHUBS_DATA.gen, scale: 2, look: 'discs', size: 'degree', card: true };
// the viewer (what may be drawn, labels in batches, a pack drawn, the live viewer: @netview) and the network as a set
// (netSet, netPrep: @netset)
//#use @netview @netset
