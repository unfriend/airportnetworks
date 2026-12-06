# Budgets: what a headset really draws

Baselines of the counts a device model draws, a story and chapter at a time and in explore mode (tools/bench/SPEC.md 25):
`<device>.json`, e.g. `quest-3.json`, written by

```
node tools/bench/bench.mjs budget all                       # one job a story on the headset in bench mode
node tools/bench/bench.mjs budget --read <ids> --write tools/bench/budgets/quest-3.json
```

and committed by the integrator. Not served (tools/ is not the app). A baseline belongs to one device model, measured with
the fair settings and the fixed view: a run on another device, eye size, scale, views or view is *NOT COMPARABLE*.

- `budget --read <ids> --against tools/bench/budgets/quest-3.json`: *OVER* (exit 1) when calls an eye grew more than 5 %
  and 4 draws, triangles more than 10 %, the run's uploads more than 25 % and 256 KB, or its programs by more than 2.
- `budget --stale`: the stories whose checkout fingerprint differs from the baseline's, or that it lacks (no relay, no
  headset): the list to measure next. The cheap check on `dev` (SPEC 25.4).

The first is here: `quest-3.json`, the owner's Quest 3 on networks-v250 (30 November 2026; SPEC 30.2, step 3).
