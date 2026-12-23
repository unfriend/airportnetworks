# The living neuron (`#cdk5live`)

The kinase CDK5 told as one journey, from a whole human brain down to the molecule and back: a real nerve cell of the
cortex, the switch at the inside of its skin, the proteins it talks to, three healthy conversations (a synapse that grows, a
nerve fibre that finds its way, a gene that is switched on), the cut that leaves the switch stuck on, the tangles of
Alzheimer's disease, a peptide that may free it, and a map that says where to look next. Then the scenes, every protein of
the map and its diseases are yours to explore. It is the story *The switch that sticks* (`packages/cdk5`) made again, in full
3D; that one stays as it is.

- **Made by**: Christiane Hütter and the Menche lab (the map of CDK5); the app's authors (everything drawn here).
- **Voice**: synthetic (Kokoro; `tools/voice/README.md`), its words in `src/text.json`.
- **The map**: `packages/cdk5`'s own data, taken by the build as it is: the authors' two arrangements of 16,376 proteins, their
  links and their disease terms (`packages/cdk5/README.md`). Nothing is laid out again or worked out here; only the
  landscape is turned as a whole and drawn 1.55 times larger, its outer shell 1.12 times.
- **The nerve cells**: real ones, from the H01 volume of the human temporal cortex, release `proofread_104` (Shapson-Coe et
  al., *Science* 2024; CC BY 4.0). The one in the middle is cell 4873639924, a pyramidal cell of layer 3 with its real thorns.
  Ours: the smoothing, the colours, the turn that sets its trunk upright, the filling of pits the tracing left in its body, and
  its mending: the tracing broke some branches, so 25 gaps of up to 34 micrometres are closed by a plain piece of branch, and
  shreds too torn to be a branch are left out. Its 48 neighbours stand where they really stand; their bodies are the traced
  ones, their branches run where the traced ones run and are about as thick, but are drawn round, without their thorns.
- **The brain**: FreeSurfer's average cortex (fsaverage; Fischl et al. 1999, from TemplateFlow); the cerebellum and the stem
  from the MNI ICBM152 2009 average (Fonov et al.). An average of many people, no one's own. Ours: the folia, the vessels, and
  the two other states: *never folded* (the same surface left to flow flat) and *shrunken* (drawn towards the white matter).
- **The molecules**: Protein Data Bank entries as smooth surfaces in their true sizes: CDK5 with p25 1UNL; calpain-2 3BOW;
  NPAS4 with ARNT on DNA 7XI4; the nucleosome 1KX5; RNA polymerase II 5FLM; tubulin 6DPU; kinesin 3KIN; the paired helical
  filament 5O3L; actin 5OOE; the NMDA receptor 7EU8; the AMPA receptor 3KG2; the sodium pump 2ZXE; a potassium channel
  2R9R; Hsp90 2CG9; 14-3-3 1QJB; pyruvate kinase 1T5A; ubiquitin 1UBQ; a neurotrophin pair with BDNF 1BND. The membrane
  proteins stand in the membrane as the OPM database places them.
- **Drawn by hand, from what is known**: the synapse and the growth cone (sculpted; no one's own), p35's first part and its
  tail of fat, the peptide, the RNA, tau's loose thread, who stands where in the crowd, every colour.
- **Permission**: `packages/cdk5`'s for the map. The rest is open data with its source named.
  **For the owner to decide**: H01 is a published, openly licensed volume without any detail of the person, but the tissue
  came from someone's operation. The app's rule is *no patient data*; the story says no more than *a real human brain*. If
  the rule means this too, `src/models/neuron.py` needs another cell (a mouse's from MICrONS would do), and the second chapter
  two new sentences.

What is illustrative, and why it is still right: `src/README.md`. Its sources are `src/`.
