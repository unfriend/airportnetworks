# All the way in 3: the plan (22 December 2026)

The plan for `packages/dive3`, *All the way in* told again with every scale remade (plan row A3 in `docs/plan.md`, where its state is kept). It replaces the plan of 21 December 2026, which the owner dropped the next day.

- `01-look-and-base.md`: the one specification every builder works from. `02-world.md`, `03-body.md`, `04-cell.md`: the models and scenes.
- `work/`: part of the specification: the shared numbers (`places-numbers.mjs`), the shader text (`look.glsl`, `vert.glsl`, `loaf.glsl`), the scripts that count and check them, two sketches. `geom.py`, `place.py` and `nuc.py` read PDB 1KX5 (rcsb.org), which is not kept here.
- `read-*.md`: what the readers found in the Cloud Forest vivarium (Robin Witzner, MIT, read and never run), in `dive` and in the picnic.

How it was made: four readers, an art director, three model designers and a check (`wf_ca8fce60-d2c`, 2.24M tokens); one settling and one recheck (`wf_5ef79d5b-10c`, 0.68M); the last 18 corrections at the start of `wf_9d390373-d83`. Where the build departs from it, the package's own `src/SPEC.md` and `README.md` are right.
