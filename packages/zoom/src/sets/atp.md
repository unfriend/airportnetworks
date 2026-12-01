# `atp`: ATP synthase (sets/atp.js)

Chapter 8, and the end of chapter 12's way back. This is lbi's `atp.js`, pasted unchanged (`ZUSE_LBI_ATP`) and wrapped.
It is assembled in its membrane, with the rotor turning 0.4 times a second as drawn (slowed down; `FACTS.atp_rate` is
the laboratory's top speed), protons flowing and ATP leaving the head.

## Wrapped

- **Spheres.** lbi's spheres are 80 triangles each, about 2,100 of them: 168,000 triangles assembled. Here they are
  icosahedra of 20 triangles with smooth normals, about 42,000 triangles.
- **The alpha chain.** lbi's front alpha (ATP5A1) is the thread's node. It is painted the thread's colour, and its
  anchor is `alpha`.
- **Subunit a** (MT-ATP6, from mitochondrial DNA) is painted `ZMT_COL`, the DNA rings' colour in the mito set. A faint
  line runs off towards the ring (`zMitoPlan`). MT-ATP8 is not in lbi's 13 parts, and the labels say so.
- **The contacts.** lbi's 21 edges, curated from structures, are recoloured to `ZCOL.measured`. The alpha's node is
  lit, and subunit a's is in the DNA's colour.

The copies are found by their spheres' centres nearest lbi's part anchors. If lbi's file changes shape, a console
warning says so.

## Params

| param | default | meaning |
| --- | --- | --- |
| `atp_a`, `atp_in`, `atp_out` | 1, 1, 0 | the zoom's |
| `atp_net` | 0 | the contacts (lbi fades the surface to 14 %). Suggested for the story: up at "It is built from about thirty protein chains" (about 23 s). |
| `atp_build` | 1 | 0 lays out the 13 parts (explore's Parts, labelled with today's symbols and lbi's old ones) |
| `atp_flow` | 1 | the protons and ATP |
| `atp_auto` | 1 | a switch, never eased: the rotor turns with the clock (story time) |
| `atp_turns` | 0 | turns added (explore sets `atp_auto` 0 and turns by its own clock) |

## Numbers

| view | triangles | draws |
| --- | --- | --- |
| at rest | 42,020 | 5 |
| contacts | 84,376 (lbi's depth pre-pass comes on) | 7 |

At rest there are 7,601 points, mostly lbi's membrane. It builds in about 90 ms headless.

Current symbols for the panel: ATP5F1A (ATP5A1), ATP5F1B (ATP5B), ATP5PO (ATP5O), ATP5PB (ATP5F1), ATP5F1C/D/E, and
ATP5MC1 to 3 (ATP5G1 to 3, one c-ring protein). `set.parts` gives both.
