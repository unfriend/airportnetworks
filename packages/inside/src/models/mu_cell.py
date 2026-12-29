"""The inside of one fibre of the arm's muscle, laid bare by a window torn into its skin: data/mu_cell.bin (sets/mu_cell.js; where every number comes from: notes/mu_cell.md).
usage: node tools/forms/python.mjs packages/inside/src/models/mu_cell.py        (a few seconds)
Our own shape, grown from numbers: no scan and nobody's picture is in it. The frame is the heart cell's (ht_cell.py), so that both ways share one maker: thousandths of a millimetre, x along the fibre, z out of it, the fall's end at FALL.
How it is made (cell_parts.py): rods (myofibrils) stand side by side as crowded things do, each the cell of one of many jittered points, its corners rounded, and it keeps that one outline from end to end: smooth, straight, touching its
neighbours, every one of them running on through the whole window. Over them lies a second layer where the window ends; there each stops at a band of its own, and one looks at its flat end. In the furrows between two rods small power
plants, in pairs beside the discs; under the skin one nucleus, flat."""
import os, sys; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from cell_parts import *
MLINE = -20.; FALL = np.array([MLINE - .28, -2.9, 5.6], F); WIN = (-21.0, -2.6, 27.0, 11.0, .05); SAR = 2.6; NOTCH = .10; R = rng(23); KEY = np.array([.62, .60, .60])     # (as in ht_cell.py and sets/flesh.js; KEY: the lamp's side, as the fibre stands in the picture)
low = lambda y: (np.asarray(y) - FALL[1]) ** 2 / 56.; skin = lambda x, y: 7.35 - low(y); tear = Tear(WIN, skin); ZL = lambda k: MLINE + SAR / 2 + SAR * k     # (low: how far the fibre's round lets a place down; ZL: the discs, all in step; a rod's own are off by a few hundredths)
def place(x, y, z): g = 1 - np.exp(-((x - FALL[0]) / 9.) ** 2); return np.stack([x, y + .11 * np.sin(.19 * x + 1.1) * g, z - low(y) + .05 * np.sin(.15 * x + 2.) * g], -1)     # (from flat to the fibre's round, and the sway all share)
# layers that follow the skin: 0 the one we end on, 1 over it at the window's ends and sides, -1 under it. (y, z) as if the fibre were flat
WIDE, DEEP = 1.10, .93; P, LAY = [], []
for l in (2, 1, 0, -1, -2):
    for i in range(-14, 15): P.append((FALL[1] + (i + .5 * (l % 2)) * WIDE, 5.6 + NOTCH - .54 + l * DEEP)); LAY.append(l)
P = np.array(P); LAY = np.array(LAY); n = len(P); own = int(np.argmin(np.hypot(P[:, 0] - FALL[1], P[:, 1] - 5.16))); keep = np.hypot(*(P - P[own]).T); P = P + R.normal(0, 1, P.shape) * np.array([.075, .045]) * np.clip((keep - .3) / 1.2, 0, 1)[:, None]
RAD = np.clip(R.normal(.665, .025, n), .62, .71); RAD[own] = .600; CH = np.round(R.random(n) * 200 + 20); CH[np.hypot(P[:, 0] - FALL[1], P[:, 1] - 5.16) < 1.75] = 243. + np.arange((np.hypot(P[:, 0] - FALL[1], P[:, 1] - 5.16) < 1.75).sum()) % 7; CH[own] = 250.; OFF = R.normal(0, .018, n); OFF[own] = 0     # (243 to 249: those round the one that opens stay bare there, sets/flesh_cell.js)
S = Rods(P, np.ones(n), RAD, place, ZL, SAR, MLINE); out = []
for i in range(n):
    l, dy = LAY[i], P[i][0] - FALL[1]
    if abs(dy) > 13.2 or l == 2 or l < 0: continue
    fine = lambda x: 2 if abs(x - FALL[0]) < 7 and abs(dy) < 4.5 else 1 if abs(x - FALL[0]) < 14 else 0; go = lambda a, b, ends=(0, 0): out.append(S.rod(i, a, b, CH[i], OFF[i], ends, own=i == own, fine=fine))
    if l == 0 or abs(dy) > 8.2: go(-52, 11.); continue     # (the layer over it: at the sides whole; before and behind the open place it stops, each rod at a band of its own)
    j = int(round(1.15 * np.sin(dy * 1.9 + .6) + .55 * R.normal() + .12 * dy)); go(-52, ZL(-5 + int(np.clip(j, -2, 1)) - (abs(dy) < 2.6)) + 1.0 + .10 * R.normal(), (0, 1)); go(max(ZL(5 + int(np.clip(-j, -1, 2))), 0) + 1.0, 11., (1, 0))
say(len(out), 'rods', sum(m.tris for m in out), 'triangles'); o0 = len(out); L0 = sorted([i for i in np.where(LAY == 0)[0] if abs(P[i][0] - FALL[1]) < 9.5], key=lambda i: P[i][0])
for a, b in zip(L0[:-1], L0[1:]):     # (power plants: in the furrow between two rods, near the discs, half sunk in it)
    y = (P[a][0] + P[b][0]) / 2; zt = max(P[a][1], P[b][1]) + .30
    for k in range(-13, 11):
        z0 = ZL(k)
        if R.random() > .40 or z0 < -50 or z0 > 8 or (own in (a, b) and abs(z0 - MLINE) < 2.2) or tear(z0, y) > .06: continue
        for s in (-1, 1):
            if R.random() < .12: continue
            h = R.uniform(.17, .30); r = R.uniform(.095, .140); out.append(pod([z0 + s * (.09 + h) + R.normal(0, .02), y + R.normal(0, .02), zt + .05 * r], h, r * 1.25, r, np.round(R.uniform(20, 235)), place, lean=R.normal(0, .05), bend=R.normal(0, .05), cut=.35 * r if R.random() < .16 else None, nu=7, nv=9))
say(len(out) - o0, 'power plants', sum(m.tris for m in out[o0:]), 'triangles')
out += [nucleus([-6.4, -3.9, 6.42], [4.9, 1.75, .62], place, .05, -.012), tear.lip(300)]
finish(__file__, 'mu_cell', out, tear, FALL, KEY, {'mline': MLINE, 'fall': FALL.tolist(), 'notch': NOTCH, 'win': WIN})
