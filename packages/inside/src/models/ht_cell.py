"""The inside of one heart cell, as a window torn into its skin lays it bare: data/ht_cell.bin (sets/ht_cell.js; where every number comes from: notes/ht_cell.md).
usage: node tools/forms/python.mjs packages/inside/src/models/ht_cell.py        (a few seconds)
Our own shape, grown from numbers: no scan and nobody's picture is in it. The frame is the giver's cell (packages/muscle, heart_cells 1): thousandths of a millimetre, x along the cell, z out of the wall, the nucleus near x = 2,
the disc at which the next cell begins near x = -40; its skin is a half-round some 10.9 by 10 from the middle line, and lies aslant by .11.
How it is made (cell_parts.py): rods of muscle (myofibrils) and rows of power plants (mitochondria) take turns across the cell, layer over layer, as in the electron microscope: each rod is the cell of one of many points, its corners
rounded, the same outline from end to end; in the columns between them a long soft oval to nearly every sarcomere. The upper layers are broken away over the middle, in steps: there each rod stops near a disc of its own, and one looks at its
flat end. Some of the power plants are broken open, a flat face with their folds. The nucleus lies in the middle of the cell, power plants crowd at its end."""
import os, sys; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from cell_parts import *
MLINE = -20.; FALL = np.array([MLINE - .28, -2.9, 5.6], F); WIN = (-20.5, -2.25, 27.0, 7.9, .11); SAR = 2.0; NOTCH = .10; DISC = -40.; R = rng(31); KEY = SOFTBOX     # (where the fall ends: sets/flesh.js, HT.fall, the top of a rod; WIN: HT.open; NOTCH: so far under the rod's top the fall ends)
yc = lambda x: WIN[4] * x; skin = lambda x, y: 10.0 * np.sqrt(np.clip(1 - ((y - yc(x) + .6) / 10.9) ** 2, 0, 1)); tear = Tear(WIN, skin); ZL = lambda k: MLINE + SAR / 2 + SAR * k; N1 = Noise(3)
low = lambda y: (np.asarray(y) - FALL[1]) ** 2 / 95.
def place(x, y, z): d = x - FALL[0]; g = 1 - np.exp(-(d / 8.) ** 2); return np.stack([x, y + (WIN[4] * d + .20 * np.sin(.17 * x + .6)) * g, z - low(y) + .10 * np.sin(.13 * x + 1.) * g], -1)     # (from straight to how the cell lies, and the sway all share; level where the fall ends)
# across the cell: rods, and columns of power plants between them; every layer half a step on from the one under it
RW, MW, DEEP = 1.42, .98, 1.32; P, LAY, KIND = [], [], []
for l in range(-1, 4):
    y, k = FALL[1] - (0 if l % 2 == 0 else (RW + MW) / 2), 0; row = [(y, 0)]
    for s in (-1, 1):
        q = y; was = 0
        while abs(q - FALL[1]) < 11.5: nxt = 0 if was else (1 if R.random() < .86 or abs(q - FALL[1]) < 3 else 0); q += s * ((RW if was == 0 else MW) + (RW if nxt == 0 else MW)) / 2; row.append((q, nxt)); was = nxt
    for q, kd in row: P.append((q, 5.6 + NOTCH - .70 + l * DEEP + (.02 if kd == 0 else .10))); LAY.append(l); KIND.append(kd)
P = np.array(P); LAY, KIND = np.array(LAY), np.array(KIND); n = len(P); own = int(np.argmin(np.hypot(P[:, 0] - FALL[1], P[:, 1] - 5.02))); keep = np.hypot(*(P - P[own]).T); P = P + R.normal(0, 1, P.shape) * np.array([.09, .06]) * np.clip((keep - .3) / 2., 0, 1)[:, None]
SZ = np.where(KIND == 0, RW, MW) / 2; RAD = np.where(KIND == 0, np.clip(R.normal(.80, .04, n), .70, .88), .52); P[own, 1] = 5.6 + NOTCH - .70; RAD[own] = .72; CH = np.round(R.random(n) * 200 + 20); m_ = (KIND == 0) & (keep < 2.9); CH[m_] = 243. + np.arange(m_.sum()) % 7; CH[own] = 250.; OFF = R.normal(0, .035, n); OFF[own] = 0
S = Rods(P, SZ, RAD, place, ZL, SAR, MLINE, gap=.03, p=9); out = []; NUC, NR = np.array([2.6, FALL[1] + .4, 4.9]), np.array([5.6, 2.3, 2.35])
top = float(S.outline(own, np.array([np.pi / 2]))[0]); P[own, 1] += 5.6 + NOTCH - (P[own, 1] + top); say('the rod of the fall: its top at', round(P[own, 1] + float(S.outline(own, np.array([np.pi / 2]))[0]), 3))
def ends_(i):
    """Where the layer of this one is broken away: (up to here from the left, from here on to the right), or None: whole."""
    l, dy = LAY[i], P[i][0] - FALL[1]
    if l <= 0: return None
    j = float(N1(np.array([[P[i][0] / 2.1, l * 3.7, 2.]], F))[0]) * 1.9; side = {1: 5.0, 2: 6.6, 3: 9.}[l]
    if abs(dy) > side + .5 * j: return None
    a, b = {1: (-32., -9.), 2: (-38., -2.), 3: (-43., 4.)}[l]; return ZL(round((a + 1.7 * j - ZL(0)) / SAR)), ZL(round((b - 1.7 * j - ZL(0)) / SAR))
runs = lambda i: [(-52., 13.)] if ends_(i) is None else [(-52., ends_(i)[0]), (ends_(i)[1], 13.)]
fits = lambda i, x: P[i][1] + RAD[i] * 1.0 - low(P[i][0]) < skin(x, P[i][0] + WIN[4] * (x - FALL[0])) - .30
in_nuc = lambda x, y, z, more=0.: ((x - NUC[0]) / (NR[0] + more)) ** 2 + ((y - NUC[1]) / (NR[1] + more)) ** 2 + ((z - NUC[2]) / (NR[2] + more)) ** 2 < 1
for i in np.where(KIND == 0)[0]:
    l, dy = LAY[i], P[i][0] - FALL[1]; fine = lambda x: 2 if abs(x - FALL[0]) < 6 and abs(dy) < 4 and l == 0 else 1 if abs(x - FALL[0]) < 13 else 0; near = l == 0 and abs(dy) < 5
    if not fits(i, -20): continue
    for a, b in runs(i):
        e = [a > -52, b < 13]; h = NUC[0] - NR[0] * np.sqrt(max(0, 1 - ((P[i][0] - NUC[1]) / (NR[1] + .55)) ** 2 - ((P[i][1] - NUC[2]) / (NR[2] + .5)) ** 2)) if in_nuc(NUC[0], P[i][0], P[i][1], .55) else 99.     # (what would run into the nucleus stops before it)
        if h < b: b = ZL(int(np.floor((h - .3 - ZL(0)) / SAR))); e[1] = True
        if b - a < 1.5: continue
        a, b = a + e[0] * R.uniform(-.25, .35), b + e[1] * R.uniform(-.35, .25); out.append(S.rod(i, a, b, CH[i], OFF[i], tuple(e), own=i == own, fine=fine, whole=l > 0 and i != own, step=14.8 if near else 17.))
        for x in [ZL(round((DISC + 2.0 * float(N1(np.array([[P[i][0] / 1.7, P[i][1] / 1.7, 7.]], F))[0]) * 1.6 - ZL(0)) / SAR))]:
            if a + .4 < x < b - .4: out.append(S.plate(i, x))
say(len(out), 'rods', sum(m.tris for m in out), 'triangles'); o0 = len(out)
def plants(i, y, z, x0, x1, ry, rz, near):
    """A column of power plants: nearly one to a sarcomere, between its two discs; now and then a short one, or one that goes on into the next."""
    k = int(np.ceil((x0 - ZL(0)) / SAR))
    while ZL(k) < x1 - .6:
        u = R.random(); w = 1 if u < .80 else 2 if u < .90 else .55; a, b = ZL(k) + R.uniform(.06, .20), ZL(k) + w * SAR - R.uniform(.06, .22); k += max(1, int(w)); c = (a + b) / 2; h = (b - a) / 2; g = R.uniform(.90, 1.08)
        if R.random() < .02 or b > x1 + .5 or tear(c, y + WIN[4] * (c - FALL[0])) > .30 or in_nuc(c, y, z, .55): continue
        if near and abs(c - FALL[0]) < 3.2 and R.random() < .15: continue
        op = R.random() < .34; out.append(pod([c, y + R.normal(0, .035), z + R.normal(0, .05)], h, ry * g, rz * g, np.round(R.uniform(20, 235)), place, lean=R.normal(0, .035), bend=R.normal(0, .035), rise=R.normal(0, .025), cut=rz * R.uniform(.05, .45) if op else None, nu=23 if (close := near and abs(c - FALL[0]) < 3.4 and abs(y - FALL[1]) < 3.) else 13 if near else 9, nv=26 if close else 14 if near else 10, pw=3.0))
for i in np.where(KIND == 1)[0]:
    if LAY[i] < 0 or not fits(i, -20): continue
    for a, b in runs(i): plants(i, P[i][0], P[i][1] + .10, a, b, .515, .60, LAY[i] == 0 and abs(P[i][0] - FALL[1]) < 5)
for k in range(34):     # (they crowd at the nucleus's end)
    t = R.uniform(0, 1); x = NUC[0] - NR[0] - R.uniform(-.6, 3.4) * (1 - .5 * t); y = NUC[1] + R.uniform(-1.6, 1.6) * (1 - .35 * abs(x - NUC[0] + NR[0]) / 3.4); z = 5.55 + R.uniform(-.1, .75)
    if not in_nuc(x, y, z, .35): out.append(pod([x, y, z], R.uniform(.45, .85), R.uniform(.28, .38), R.uniform(.28, .38), np.round(R.uniform(20, 235)), place, lean=R.normal(0, .35), rise=R.normal(0, .12), cut=.05 if R.random() < .25 else None, pw=2.6))
say(len(out) - o0, 'power plants', sum(m.tris for m in out[o0:]), 'triangles')
out += [nucleus(NUC, NR, place, .02, -.004), tear.lip(high=1.25, tuck=True)]
finish(__file__, 'ht_cell', out, tear, FALL, KEY, {'mline': MLINE, 'fall': FALL.tolist(), 'notch': NOTCH, 'win': WIN}, reach=1.3)
