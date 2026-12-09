//#extend
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the network: its options (netSet, tools/engine/SPEC.md, "Network stories (V3)"): the network made from the data's
// seed (gen: netGen's options), its longest side in the set's units (scale), its look ('discs': spheres up to 2,000 nodes,
// discs past them; 'glow'), and the node card (card: true, beside the network while a node is selected; unsaid, no card)
const NET = { gen: YOURKEY_DATA.gen, scale: 2, look: 'discs', card: true };
// the viewer (what may be drawn, labels in batches, a pack drawn, the live viewer: @netview) and the network as a set
// (netSet, netPrep: @netset)
//#use @netview @netset
