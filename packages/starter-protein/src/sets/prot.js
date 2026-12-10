// The protein template's set: proteins on the shared parts (tools/engine/e2_scene.js's protSet; tools/engine/SPEC.md,
// "Proteins (S2)"), their lines the data's (sets/data.js, STARTER_PROTEIN_DATA.proteins: each a structure file of the package's
// models/ folder) and their crowd the data's too (STARTER_PROTEIN_DATA.crowd: its side in angstroms, its molecules, its seed). Its
// options: size (the crowd's cube's side in the set's units), heroR (the radius of the protein shown alone), and, unsaid
// here, hole, colours, px, fade and budget (MOLC's levels, fade and budgets). Seekable: the protein alone by prot_one (0 to
// 1), prot_hero (which, by number: a step param), prot_look (0 far: its few coarse balls; 1 middle: its surface; 2 near:
// each residue a ball, coloured by its chain) and prot_chain (one chain lit, -1 none: a step param); the crowd by prot_open
// (from a dot to the cube), prot_kind (one protein lit, -1 none: a step param) and prot_sel (a molecule selected, -1 none: a
// step param); prot_fit shrinks the protein alone into the gap in the crowd's middle (0 its own size, 1 the crowd's) and
// prot_turn turns both (degrees). Its anchors: centre, hero, chain0 and chain1 (the chains' middles), corner, sel and each
// protein's key; its views far, default, near (the protein alone), cube and inside (the crowd). Explore mode's Protein tab
// drives prot_kind (and prot_hero), prot_sel, prot_one (and prot_open) and prot_look through the fields of XDEF
// (engine/e4_explore.js)
const PROT = { proteins: STARTER_PROTEIN_DATA.proteins, crowd: STARTER_PROTEIN_DATA.crowd, size: 1.2, heroR: 0.32 };
SETS.prot = K => protSet(K, PROT, 'prot');
SETS.prot.prep = ms => protPrep(PROT, ms);   // the structure files fetched and the crowd packed a slice at a time in the load's steps
