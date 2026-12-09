# cellVIEW and the work citing it: what we can use (9 December 2026)

The owner, 9 December 2026: "for the cellwalk things i think we should look into these
https://www.cg.tuwien.ac.at/page/cellview/ https://repositum.tuwien.at/handle/20.500.12708/6402 and further publications
citing this". Read for plan rows HB (hidden balls), AD (adaptive detail) and S4 (zoom across scales) in
`docs/plan-2026-12-08.md`. CellWalk itself (cellwalk.ca) is a native Apple app that draws Scripps' Mycoplasma cell (Maritan
et al.) "one sphere for each atom"; its site says nothing about how it draws, so this page reads the research it comes from.

## What was read

- The cellVIEW page (TU Wien): "a Tool for Illustrative and Multi-Scale Rendering of Large Biomolecular Datasets", Unity3D,
  open source (github.com/illvisation/cellVIEW-i), scenes from cellPACK (HIV, Mycoplasma, blood plasma).
- The paper: Le Muzic, Autin, Parulek, Viola, *cellVIEW*, Eurographics VCBM 2015, pp. 61-70 (its PDF, read in full where
  it matters). "60 Hz display rate on datasets representing large viruses and bacterial organisms"; "up to 100 million
  atoms at 10 fps on commodity hardware" (an earlier version); a desktop GTX Titan.
- The thesis: Mathieu Le Muzic, *From atoms to cells: interactive and illustrative visualization of digitally reproduced
  lifeforms*, PhD, TU Wien 2016 (advisor Ivan Viola), doi 10.34726/hss.2016.33787 (its PDF, the culling chapter).
- The 82 works OpenAlex lists as citing the paper (titles, years, venues; the ten most useful abstracts read). Semantic
  Scholar refused automated reads (429).

## How cellVIEW draws (from the paper and the thesis)

1. **Atoms as sphere impostors** (a flat square per atom, shaded as a sphere), not meshes: "a much lower vertex count than
   sphere meshes for the same results". Atoms are made on the GPU per molecule (tessellation shaders), never stored.
2. **Hidden atoms skip their shading: conservative depth.** "Upon drawing the atoms, many of them are actually occluded by
   other atoms ... a well-known limitation of graphics hardware has been the lack of early depth fragment rejection for depth
   impostors ... it is now possible to activate early depth rejection when a fragment is modifying the output depth value
   ... called conservative depth output ... we must output a depth which is greater than the depth of the 2D billboard."
   The square is placed at the sphere's front, and the shader may only push depth further back, so the GPU can still reject
   hidden fragments before shading them.
3. **Hidden molecules are culled before they are drawn: a hierarchical depth buffer, temporally.** At a frame's start the
   molecules seen last frame are drawn first; from that partial depth a depth pyramid (each smaller level keeps the deepest
   value) is built; every other molecule is tested against it with four lookups of its screen square, in one compute pass;
   only those that pass are drawn; an item buffer (each pixel's molecule id) says which were seen, for the next frame. This
   replaced per-cell hardware occlusion queries (Grottel et al. 2010), whose one draw per query "is guaranteed to perform
   poorly" with millions of instances. Gain: "with our most complex scene, we were able to save up to 50% of the rendering
   computation thanks to batched occlusion queries".
4. **Level of detail by clustering**: each molecule's atoms are clustered offline (k-means on the GPU) into four levels, one
   sphere per cluster sized to it ("from 10182 to 50 while preserving the overall shape"); a level by distance. Also a
   clearer, less cluttered picture at a distance, "inspired by the work of scientific illustrators".
5. **Only ids are written while drawing**; colours are looked up from the id in a later full-screen pass (less writing).
6. DNA generated on the GPU from control points; cut-aways by clipping objects and per-species visibility (Visibility
   Equalizer, 2016); scenes built on the GPU (Instant Construction, Klein et al. 2017).

## What carries over to a Quest 3 in WebGL 2 (our judgement, not the papers')

- **(1) We have.** `BALLD` draws balls as impostor points; `MOLC` and `molCoarse` draw molecules far as a few coarse balls
  (6 to 25 each), middle as level-2 surfaces, near as full surfaces (`tools/packages/DRAWING.md`).
- **(2) Not directly.** WebGL 2 has no conservative-depth qualifier. The same effect on a Quest: near balls that do not write
  their own depth (a real mesh ball of 80 triangles, or an impostor placed at the sphere's front without `gl_FragDepth`),
  so the GPU's early rejection works again; today our near impostors write depth, so a hidden near ball costs what a seen
  one does. Row HB's A/B: impostor with depth against mesh balls against front-placed flat impostors.
- **(3) In a WebGL form.** No compute shaders, but the same idea fits: draw last frame's visible set first, build a small
  depth pyramid with a few fragment passes (deepest of four), and let the balls' vertex shader read it (vertex texture
  fetch exists in WebGL 2) and drop a ball whose square lies behind it (no read-back to the CPU, no stall). Cheaper first
  step: per-cell occlusion queries with last frame's answers (the crowds bed already has cells, front-to-back order and a
  CPU hidden-cell test). Both are row HB's build, after its count; on a tile-based GPU a depth texture costs a resolve, so
  only measured numbers decide. Their 50 % on a desktop is the ceiling to expect, not a promise.
- **(4) We have**, at three levels; their clustering per molecule is a way to make our coarse levels for new structures
  (S2's protein parts take `molCoarse`).
- **(5) No.** A full-screen pass per eye at 1680 x 1760 and 120 Hz costs more on a Quest than it saves.

## The work citing it, most useful first

| Year | Work | Why for us |
| --- | --- | --- |
| 2024 | Rose et al., *Mesoscale Explorer*, Protein Science (doi 10.1002/pro.5177) | large molecular scenes (billions of atoms) drawn in a **web browser** with Mol*: the nearest to our WebGL case; read for how it culls and picks levels (row HB) |
| 2026 | Rose et al., *Mol\* web molecular graphics engine*, Protein Science (10.1002/pro.70514) | Mol*'s rendering primitives and how it handles large scenes in WebGL |
| 2026 | Slanináková et al., *MolViewStories*, Protein Science (10.1002/pro.70540) | open-source web platform for narrated molecular stories with synchronised audio, on Mol*, WebGL and **WebXR**: a peer to our app |
| 2019 | Schütz et al., *Real-Time Continuous Level of Detail Rendering of Point Clouds*, IEEE VR (10.1109/vr.2019.8798284) | continuous detail without popping, made for VR (row AD) |
| 2021 | Ibrahim et al., *Probabilistic Occlusion Culling using Confidence Maps*, TVCG (10.1109/tvcg.2021.3114788) | occlusion culling for large particle data (row HB) |
| 2019 | Halladjian et al., *Scale Trotter*, TVCG (10.1109/tvcg.2019.2934334) | a smooth travel from the nucleus to the atoms of DNA across many scales (row S4) |
| 2021 | Alharbi et al., *Nanotilus*, TVCG (10.1109/tvcg.2021.3133592) | guided tours inside crowded scenes in VR, inside-out, managing what hides what |
| 2025 | Alharbi et al., *Nanouniverse*, TVCG (10.1109/tvcg.2025.3618914) | virtual instancing and coarse proxy meshes for trillions of atoms (ray tracing: desktop only, the proxy idea carries) |
| 2021 | Ozvoldik et al., *Assembly of Biomolecular Gigastructures ... Vulkan*, JCIM (10.1021/acs.jcim.1c00743) | coarse "pet" atoms, about 1/50 of the atoms tracing the surface: like `molCoarse` |
| 2021 | Kouřil et al., *Molecumentary*, TVCG (10.1109/tvcg.2021.3130670) | narrated documentaries made from real-time molecular visualisation: what our stories do |
| 2018 | Kouřil et al., *Labels on Levels*, TVCG (10.1109/tvcg.2018.2864491) | labelling crowded multi-scale scenes (our labels where the eye looks) |
| 2017 | Klein et al., *Instant Construction and Visualization of Crowded Biological Environments*, TVCG (10.1109/tvcg.2017.2744258) | building crowded cells fast (membranes by tiles, fibres by random walks) |
| 2021 | Maritan et al., *Building Structural Models of a Whole Mycoplasma Cell*, J Mol Biol (10.1016/j.jmb.2021.167351) | CellWalk's cell; a possible data source for a story (its licence unchecked) |
| 2018 | Müller et al., *Interactive Molecular Graphics for Augmented Reality Using HoloLens*, J Integr Bioinform (10.1515/jib-2018-0005) | molecular graphics on a standalone headset's GPU |

The other citing works are reviews, education studies, colour and labelling methods, and desktop tools.

**The threads since 2015**: from building and drawing everything on a desktop GPU (cellVIEW, compute and tessellation)
to the web (Mol*, Mesoscale Explorer, MolViewStories with WebXR); from fixed levels to continuous detail without popping
(Schütz); to ray tracing with virtual instances for the largest scenes (Nanouniverse, desktop only); and towards narrated,
guided tours (Molecumentary, Nanotilus) that are what this app does.

**Next reading** (within row HB's count, one cheap reader): Mesoscale Explorer and the Mol* engine paper for their culling
and levels in WebGL, and MolViewStories as a peer (what it does in WebXR, how it times audio with the scene).
