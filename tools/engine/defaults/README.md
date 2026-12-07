# Default engine files (slice P1-3)

A story whose `src/engine/` has no `e1_head.js`, `e2_scene.js`, `e5_xr.js`, `e6_panels.js` or `e7_app.js` takes the file
of that name here (`tools/engine/groups.mjs`, `engineFile()`; `tools/engine/SPEC.md`, "Groups, defaults and the
duplicate-name check"). Its text goes into the story's `main.js` as if the story held it, so a default carries no comment
of its own, and a change to one changes the `main.js` of every story that takes it: run `node tools/engine/all.mjs`.

- `e5_xr.js`: `//#use @xr`, the headset's 113 parts (micro, mutation, ovary, qubits, soil and topo take it: their own byte-for-byte copies were deleted on 7 December
  2026, the owner's word).

A default is made only from a file several stories hold the same. `node tools/engine/groups.mjs` lists the stories that
take each default and those whose own file equals it.
