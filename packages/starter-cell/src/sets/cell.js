// The cell template's set: a cell on the shared parts (tools/engine/e2_scene.js's cellSet; tools/engine/SPEC.md, "The cell
// (S1)"), its proteins the data's (sets/data.js, STARTER_CELL_DATA.proteins: one a line, each in the places where it is
// documented) and its move the data's too (STARTER_CELL_DATA.moves). Its options: per (balls a protein in each of its places),
// size (a ball's radius; the cell's is 1), detail (the skins': 0.5 halves the segments the two cells use, 28,024 triangles;
// 1 is their segments, 115,584), seed (the spots' salt), pores and cytosk (false: none), way (the balls: 'ico80' real spheres up to
// DRAW.spheres80, 'imp' past). Seekable: its organelles by cell_org (0 to 10, each easing in over one: 1 the membrane
// alone), its skins by cell_shell, its proteins by cell_prot (0 to 1, each at its turn), one place alone by cell_iso (a
// place's number, -1 none: a step param), a protein selected by cell_sel (its number in the data's list, -1 none: a step
// param) and the moves by cell_move (0 at rest, 1 done). Its anchors: centre, each organelle (pm, nuc, nucl, ne, er, golgi,
// mito, lyso, endo, perox, cytosk, centro), sel (the selected protein) and mover (the moving one, where it is now); its
// views default, close and nucleus. Explore mode's Cell tab drives cell_iso, cell_sel, cell_shell and cell_move through the
// fields of XDEF (engine/e4_explore.js)
SETS.cell = K => cellSet(K, { proteins: STARTER_CELL_DATA.proteins, moves: STARTER_CELL_DATA.moves, per: 8, detail: 0.5 }, 'cell');
