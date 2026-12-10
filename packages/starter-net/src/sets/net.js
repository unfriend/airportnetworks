// The network template's set: a network on the shared viewer (tools/engine/e2_scene.js's netSet; its options NET in
// engine/e2_scene.js, the network itself the data's: STARTER_NET_DATA.gen). Both as functions: a set's file is pasted before
// engine/e2_scene.js states NET. netPrep makes the network and loads it in the load's steps; netSet draws it (spheres for a
// network up to 2,000 nodes, discs past), seekable: its two layouts blended by params, net_la and net_lb (step params, by
// number) and net_mix (0 the first alone, 1 the second: timeline.json ramps it), its look by net_node, net_bright,
// net_links, net_linkw and net_names, a node selected by the story by net_sel (-1 none); in explore mode (net_view 1) the
// Network tab's fields instead (engine/e4_explore.js). Its anchors: centre and hub (the node with the most links), each
// where its node is drawn now; its views default and close (tools/engine/SPEC.md, "Network stories (V3)")
SETS.net = K => netSet(K, NET, 'net');
SETS.net.prep = () => netPrep(NET);   // the network made and loaded a step at a time in the load's steps
