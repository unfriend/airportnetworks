"""The refrigerator (data/fridge.bin): an open dilution refrigerator, from the flange at room temperature to the chip's holder, by the
plate spacings of a real one (S. Krinner et al., EPJ Quantum Technology 6:2, 2019, table 1) and by photographs of open machines.
usage: python fridge.py <out.bin> [--quick]
"""
import os, sys
import numpy as np
from shapely.geometry import Point, box
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import kit as Q
from metal import *
QUICK = '--quick' in sys.argv; S = 2.0; UP = .70   # (units a metre; the middle)
# the plates: height (m, their upper face), radius, thickness, metal. The cable lengths between them are the paper's: 200, 290, 250, 170, 140 mm
PL = [('flange', 0, .300, .018, 'alu'), ('k50', -.200, .262, .010, 'silver'), ('k4', -.490, .236, .010, 'gold'), ('still', -.740, .204, .008, 'gold'), ('cp', -.910, .188, .008, 'gold'), ('mxc', -1.050, .182, .012, 'gold')]
Y = {p[0]: p[1] for p in PL}; R = {p[0]: p[2] for p in PL}; T = {p[0]: p[3] for p in PL}; ROOM = {p[0]: i for i, p in enumerate(PL)}; COAX, MOUNT = 6, 7
r = Q.rng(4); parts = []; add = lambda m, metal, room, gloss=None: (parts.append(dress(m, metal, room, gloss)), m)[1]
pol = lambda q, a: np.array([q * np.cos(a), q * np.sin(a)])

# ------------------------------------------------------- where things pass --
# six round ports carry the coax lines, two at the back the cold heads, one the pumping line; the middle is a shaft one can look down
PORT = [(.118, np.radians(a)) for a in (62, 118, 178, 2, 238, 302)]; PR = .036; COLD = [pol(.128, np.radians(a)) for a in (213, 327)]; PUMP = np.array([.0, -.012])
def lines_of(k):   # a port's lines: 12 in a round grid
    c = pol(*PORT[k]); a0 = PORT[k][1]; q = [(.0095, 4, .4), (.0240, 9, .1)]; return [c + pol(d, a0 + o + 2 * np.pi * i / n) for d, n, o in q for i in range(n)]
LINES = [(k, p) for k in range(len(PORT)) for p in lines_of(k)]
for name, y, rad, th, metal in PL:
    P = Point(0, 0).buffer(rad, 32); cut = []; top = name in ('flange', 'k50')
    cut.append(Point(*PUMP).buffer(.043 if name != 'mxc' else .012, 14))
    if name in ('flange', 'k50'): cut += [Point(*c).buffer(.040, 20) for c in COLD]
    if name == 'k4': cut += [Point(*c).buffer(.018, 14) for c in COLD]
    if name in ('still', 'cp'): cut += [Point(*pol(.118, np.radians(a))).buffer(.020, 14) for a in (213, 327)] + [Point(*pol(.150, np.radians(a))).buffer(.010, 10) for a in (30, 90, 150)]
    if name == 'mxc': cut += [Point(*pol(q, np.radians(a))).buffer(.0024, 3) for q in (.064, .150) for a in range(0, 360, 20)]
    P = P.difference(unary_union(cut + [Point(*pol(*p)).buffer(PR - .004, 10) for p in PORT])); sm = [Point(*pol(rad - .010, np.radians(a + 20))).buffer(.0026, 3) for a in range(0, 360, 30)]
    P = P.difference(unary_union(sm)); add(slab(P, y - th, y, .0012, 1.4e-4 if QUICK else 2.2e-4), metal, ROOM[name], .80 if metal == 'gold' else None)
    # each port's own round plate, a step above the plate, screwed down, a hole for every line
    if name != 'flange':
        for k, p in enumerate(PORT):
            c = pol(*p); D = Point(*c).buffer(PR, 14); add(slab(D, y, y + .004, .0007, 3e-5), metal if name != 'k50' else 'gold', ROOM[name], .84); parts.append(dress(copies(screw(.0026, .0026, 8), [[(c + pol(PR - .004, a + .3))[0], y + .004, (c + pol(PR - .004, a + .3))[1]] for a in np.arange(6) * np.pi / 3]), 'steel', ROOM[name]))
    else:
        for k, p in enumerate(PORT): c = pol(*p); add(lathe([(0, 0), (PR + .006, 0), (PR + .006, .010), (PR + .004, .012), (0, .012)], 28).moved(np.eye(3), [c[0], y, c[1]]), 'alu', 0); parts.append(dress(copies(screw(.0032, .0032, 10), [[(c + pol(PR + .001, a))[0], y + .012, (c + pol(PR + .001, a))[1]] for a in np.arange(8) * np.pi / 4]), 'steel', 0))
    # screws round the rim, every other hole; and round the pump line
    parts.append(dress(copies(screw(.0036, .0036, 12), [[pol(rad - .010, np.radians(a + 5))[0], y, pol(rad - .010, np.radians(a + 5))[1]] for a in range(0, 360, 30)]), 'steel', ROOM[name]))

# ------------------------------------------------------- posts and struts --
def post(q, a, y1, y0, rr, metal, room, foot=True):
    c = pol(q, a); add(rod(rr, y0, y1, 18).moved(np.eye(3), [c[0], 0, c[1]]), metal, room)
    if foot: add(lathe([(rr, y0), (rr * 2.0, y0), (rr * 2.0, y0 + .006), (rr * 1.45, y0 + .009), (rr * 1.45, y0 + .034), (rr * 1.30, y0 + .036), (rr, y0 + .036)], 18).moved(np.eye(3), [c[0], 0, c[1]]), 'gold', room); add(lathe([(rr, y1 - .030), (rr * 1.45, y1 - .028), (rr * 1.45, y1 - .008), (rr * 2.0, y1 - .006), (rr * 2.0, y1), (rr, y1)], 18).moved(np.eye(3), [c[0], 0, c[1]]), 'gold', room)
for (u, v, q, n, rr, a0) in (('flange', 'k50', .232, 6, .0085, 30), ('k50', 'k4', .206, 6, .0080, 30), ('k4', 'still', .180, 6, .0065, 30), ('still', 'cp', .166, 3, .0050, 90), ('cp', 'mxc', .160, 3, .0050, 30)):
    for i in range(n): post(q, np.radians(a0 + 360 / n * i), Y[u] - T[u], Y[v], rr, 'steel', ROOM[v])
for u, v, q, a0 in (('still', 'cp', .160, 30), ('cp', 'mxc', .156, 90)):   # (slanting struts between the cold plates)
    for i in range(3):
        a = np.radians(a0 + 120 * i); A = pol(q, a - .13); B = pol(q, a + .13); add(Q.tube([[A[0], Y[u] - T[u], A[1]], [B[0], Y[v], B[1]]], .0032, 10), 'steel', ROOM[v])
        for c, y in ((A, Y[u] - T[u] - .004), (B, Y[v] + .004)): add(block(.016, .008, .012).moved(rot('y', -a), [c[0], y, c[1]]), 'gold', ROOM[v])

# ------------------------------------------------------------- the middle --
# the still's pumping line, with its bellows; the still; coiled and stepped heat exchangers; the mixing chamber
def bellows(y0, y1, rr, n, d=.0045):
    q = [(rr - .001, y0)]
    for i in range(n): a = y0 + (y1 - y0) * (i + .2) / n; b = y0 + (y1 - y0) * (i + .5) / n; c = y0 + (y1 - y0) * (i + .8) / n; q += [(rr, a), (rr + d, b - (b - a) * .35), (rr + d, b + (b - a) * .35), (rr, c)]
    q.append((rr - .001, y1)); return lathe(q, 30, soft=range(1, len(q) - 1))
at = lambda m, c=PUMP: m.moved(np.eye(3), [c[0], 0, c[1]])
for a, b in ((Y['flange'] - .018, Y['k50']), (Y['k50'] - .010, Y['k4']), (Y['k4'] - .010, Y['still'])):
    m = (a + b) / 2; add(at(bellows(m - .034, m + .034, .030, 11)), 'steel', ROOM['k50']); add(at(lathe([(.031, b), (.040, b), (.040, b + .008), (.030, b + .012), (.030, m - .036), (.034, m - .034)], 30)), 'steel', ROOM['k50']); add(at(lathe([(.034, m + .034), (.030, m + .036), (.030, a - .012), (.040, a - .008), (.040, a), (.030, a)], 30)), 'steel', ROOM['k50'])
    parts.append(dress(at(copies(screw(.0026, .0026, 8), [[.0355 * np.cos(q), b + .008, .0355 * np.sin(q)] for q in np.arange(10) * np.pi / 5])), 'steel', 1))
y = Y['still'] - T['still']; add(at(lathe([(0, y - .052), (.046, y - .052), (.050, y - .048), (.050, y - .010), (.056, y - .008), (.056, y), (0, y)], 40)), 'gold', 3, .86); parts.append(dress(at(copies(screw(.0026, .0026, 8).moved(rot('x', np.pi)), [[.053 * np.cos(q), y - .008, .053 * np.sin(q)] for q in np.arange(16) * np.pi / 8])), 'steel', 3))
a = np.linspace(0, 2 * np.pi * 6.0, 200 if not QUICK else 100); add(at(Q.tube(np.stack([.040 * np.cos(a), y - .060 - a / (2 * np.pi) * .0135, .040 * np.sin(a)], 1), .0046, 9)), 'dull', 4, .6)
y = Y['cp'] - T['cp']
for i in range(6): add(at(lathe([(.014, y - .012 - .0148 * i), (.031, y - .012 - .0148 * i), (.033, y - .010 - .0148 * i), (.033, y - .003 - .0148 * i), (.031, y - .001 - .0148 * i), (.014, y - .001 - .0148 * i)], 34)), 'silver', 5, .72); add(at(rod(.0145, y - .017 - .0148 * i, y - .010 - .0148 * i, 18)), 'black', 5)
y = Y['mxc']; add(at(lathe([(.050, y), (.050, y + .010), (.047, y + .012), (.040, y + .012), (.040, y + .034), (.036, y + .038), (0, y + .038)], 44)), 'silver', 5, .70); parts.append(dress(at(copies(screw(.0028, .0030, 10), [[.0450 * np.cos(q), y + .012, .0450 * np.sin(q)] for q in np.arange(18) * np.pi / 9])), 'steel', 5))

# ---------------------------------------------------------- the cold heads --
# two pulse tube coolers: steel tubes in pairs, a copper stage at the 50 K and at the 4 K plate, joined to the plates by copper braids
def braid(C, rr, room, strands=9, sides=13):
    n = max(24, int(len(C) * (1 if not QUICK else .5))); C = Q.spline(C, 3 * n if not QUICK else 2 * n); m = Q.tube(C, rr, sides, caps=False); k = np.arange(len(m.pos)); s = k // sides; t = (k % sides) / sides; L = np.linalg.norm(np.diff(C, axis=0), axis=1).mean() * s; p = 2 * np.pi * (t * 4 + L * 58); q = 2 * np.pi * (t * 4 - L * 58)
    w = np.maximum(np.sin(p) * np.where(np.sin(q * .5) > 0, 1, .55), np.sin(q) * np.where(np.sin(p * .5) > 0, 1, .55)); m.pos = m.pos + m.nrm * (rr * .13 * w[:, None]).astype(F); m.normals(); return m.set(col=(np.array(METAL['copper'][0], F) * (.55 + .45 * Q.smoothstep(-.6, .9, w))[:, None]).astype(F), mem=1, gloss=.5, room=room)
for s, c in zip((-1, 1), COLD):
    y1, y2 = Y['k50'], Y['k4']; o = np.array([c[1], -c[0]]) / np.linalg.norm(c) * .017
    for q, rr in ((o, .0125), (-o, .0155)): d = c + q; add(rod(rr, y1 + .028, Y['flange'] - .016, 20).moved(np.eye(3), [d[0], 0, d[1]]), 'steel', 1); add(rod(rr * .72, y2 + .034, y1 + .004, 18).moved(np.eye(3), [d[0], 0, d[1]]), 'steel', 2)
    add(slab(Point(*c).buffer(.036, 24), y1 + .004, y1 + .030, .0015, 1e-4), 'copper', 1); add(slab(Point(*c).buffer(.031, 24), y2 + .016, y2 + .036, .0015, 1e-4), 'copper', 2); add(slab(Point(*(c * 1.05)).buffer(.050, 24), Y['flange'], Y['flange'] + .030, .002, 2e-4), 'alu', 0)
    for y, q, rm in ((y1, 1.0, 1), (y2, .92, 2)):
        for j in (-1, 0, 1):
            d = pol(1, np.arctan2(c[1], c[0]) + j * .62); A = np.append(c + d * .030, 0)[[0, 2, 1]] + [0, y + .020, 0]; B = np.append(c + d * .078 * q, 0)[[0, 2, 1]] + [0, y + .010, 0]; mid = (A + B) / 2 + [0, .026, 0]; parts.append(braid([A, A + np.append(d * .010, 0)[[0, 2, 1]] + [0, .008, 0], mid, B - np.append(d * .008, 0)[[0, 2, 1]] + [0, .010, 0], B], .0058, rm)); add(block(.020, .012, .016).moved(rot('y', -np.arctan2(d[1], d[0])), B - [0, .005, 0]), 'copper', rm); add(screw(.0034, .0034, 10).moved(np.eye(3), B + [0, .001, 0]), 'steel', rm)
# two woven ribbons of thin wires
for a in (90, 262):
    q = .150; w = .0085; o = pol(1, np.radians(a)); t = np.array([-o[1], o[0]]); ys = np.linspace(Y['flange'] - .02, Y['mxc'] + .004, 90); wob = .010 * np.sin(ys * 23) + .006 * np.sin(ys * 51 + 1); c = o[None] * (q + wob)[:, None]; n = len(ys); e = [c + t * s * w for s in (-1, 1)]
    P = np.concatenate([np.stack([x[:, 0], ys, x[:, 1]], 1) for x in e]); i = np.arange(n - 1); I = np.concatenate([np.stack([i, i + 1, i + n], 1), np.stack([i + 1, i + n + 1, i + n], 1)]); m = Q.Mesh(P, I); b = Q.Mesh(P - np.append(o, 0)[[0, 2, 1]] * .0006, I[:, ::-1]); add(Q.join([m, b]), 'loom', 6)
    for nm in ('k50', 'k4', 'still', 'cp', 'mxc'):
        for y in ((Y[nm] + .006, Y[nm] - T[nm] - .006) if nm != 'mxc' else (Y[nm] + .006,)):
            z = q + .010 * np.sin(y * 23) + .006 * np.sin(y * 51 + 1); M = rot('y', -np.radians(a) + np.pi / 2); add(block(.030, .012, .009, .0008, .001, 6e-5).moved(M, [o[0] * z, y, o[1] * z]), 'copper' if nm in ('k50', 'k4') else 'gold', ROOM[nm]); s = o * (z + .0045); parts.append(dress(copies(screw(.0020, .0018, 10).moved(M @ rot('x', np.pi / 2)), [[(s + t * k * .0115)[0], y, (s + t * k * .0115)[1]] for k in (-1, 1)]), 'steel', ROOM[nm]))

# ------------------------------------------------------------ the coax lines --
SMA, ATT = sma(), attenuator(); cab = []; con = []; att = []; HELD = [i for i, (k, p) in enumerate(LINES) if k in (0, 1)]   # (the two ports in front feed the chip)
for i, (k, p) in enumerate(LINES):
    o = pol(1, PORT[k][1]) if i % 2 else pol(1, PORT[k][1] + (.9 if (i // 2) % 2 else -.9)); side = np.array([-o[1], o[0]]); at3 = lambda q, y: np.array([q[0], y, q[1]])
    C = [at3(p, Y['flange'] + .010), at3(p, Y['flange'] - .05), at3(p, Y['k50'] + .02), at3(p, Y['k50'] - .05), at3(p, Y['k4'] + .030)]; cab.append(Q.tube(np.array(C), .00115, 6, caps=False)); con.append(at3(p, Y['k50'] + .004)); att.append(at3(p, Y['k4'] + .017))
    for u, v, loop in (('k4', 'still', 1), ('still', 'cp', 0), ('cp', 'mxc', 1)):
        y1, y0 = Y[u] - T[u] - .012, Y[v] + (.030 if v != 'still' else .016); rl = .0115 + .0035 * r.random(); ym = y0 + (.052 if v == 'still' else .040) + .016 * r.random(); q = [at3(p, y1), at3(p, (y1 + ym) / 2)]
        if loop:
            for a in np.linspace(0, 2 * np.pi, 15 if not QUICK else 9): q.append(at3(p + o * rl * (1 - np.cos(a)) + side * (.0042 * (a / 2 / np.pi - .5)), ym - rl * np.sin(a)))
        q += [at3(p, (y0 + ym) / 2 - .004), at3(p, y0)]; cab.append(Q.tube(np.array(q), .00115, 6, caps=False)); con.append(at3(p, Y[u] - T[u] - .012)); (att if v != 'still' else con).append(at3(p, Y[v] + (.017 if v != 'still' else .004)))
con = np.array(con); up = con[:, 1] > 0; low = [abs(c[1] - (Y[u] - T[u] - .012)) < 1e-6 for c in con for u in ('k4', 'still', 'cp')]; low = np.array(low).reshape(-1, 3).any(1)
parts.append(dress(Q.join([SMA.moved((rot('x', np.pi) if l else np.eye(3)) @ rot('y', 6.28 * r.random()), c + ([0, .012, 0] if l else [0, 0, 0])) for c, l in zip(con, low)]), 'gold', COAX, .8)); parts.append(dress(copies(ATT, att), 'brass', COAX, .8))

# ---------------------------------------------------- under the last plate --
yb = Y['mxc'] - T['mxc']; HY = yb - .185   # (the chip's height)
# copper boards with rows of filters, their cables bent back in half circles
for a in (28, 152, 208, 332):
    A = np.radians(a); M = rot('y', -A + np.pi / 2); c = pol(.128, A); B = [dress(block(.046, .200, .006, .0008, .0010, 1.2e-4).moved(np.eye(3), [0, -.100, 0]), 'copper', MOUNT), dress(block(.052, .010, .024).moved(np.eye(3), [0, -.005, .004]), 'copper', MOUNT)]
    for j in range(9):
        y = -.024 - j * .0200
        for s in (-1, 1):
            B.append(dress(SMA.moved(rot('x', np.pi / 2) @ rot('y', 6.28 * r.random()), [s * .012, y, .003]), 'gold', MOUNT, .72)); B.append(dress(SMA.moved(rot('x', -np.pi / 2) @ rot('y', 6.28 * r.random()), [s * .012, y, -.003]), 'gold', MOUNT, .72))
        t = np.linspace(0, np.pi, 13); h = .021 + .004 * r.random(); B.append(dress(Q.tube(np.stack([.012 * np.cos(t), y - .002 * np.sin(t), .015 + h * np.sin(t)], 1), .00115, 6, caps=False), 'steel', MOUNT)); B.append(dress(Q.tube(np.stack([.012 * np.cos(t), y + .002 * np.sin(t), -.015 - h * np.sin(t)], 1), .00115, 6, caps=False), 'steel', MOUNT))
    B.append(dress(copies(screw(.0028, .0028, 10), [[s * .020, 0.0, .010] for s in (-1, 1)]), 'steel', MOUNT)); m = Q.join(B); parts.append(m.moved(M, [c[0], yb, c[1]]))
# the holder: a gold finger down from the plate, a copper frame, two blocks of connectors, between them the board with the chip in its well
Z = .030; fr = Q.join
add(block(.030, .100, .012, .001, .002, 1.2e-4).moved(np.eye(3), [0, yb - .050, Z - .012]), 'gold', MOUNT); add(block(.060, .010, .050).moved(np.eye(3), [0, yb - .005, Z - .010]), 'gold', MOUNT); add(slab(box(-.036, -.086, .036, .086).difference(box(-.0045, -.0045, .0045, .0045)), -.004, .004, .0008, 6e-5).moved(rot('x', np.pi / 2), [0, HY, Z - .004 - .0005]), 'copper', MOUNT)
for s in (-1, 1):
    add(block(.066, .052, .010, .0010, .0016, 8e-5).moved(np.eye(3), [0, HY + s * .056, Z + .005]), 'alu', MOUNT); parts.append(dress(copies(screw(.0032, .0032, 14), [[q * .0285, 0, 0] for q in (-1, 1)]).moved(rot('x', np.pi / 2), [0, HY + s * .056 + .012 * s, Z + .010]), 'steel', MOUNT)); g = [(i, j) for j in range(4) for i in range(4)]; P0 = [np.array([-.0165 + .011 * i + (.0025 if j % 2 else -.0025), HY + s * .056 - .0170 + .0112 * j, Z + .010]) for i, j in g]
    parts.append(dress(copies(SMA, P0, [rot('x', np.pi / 2) @ rot('y', 6.28 * r.random()) for _ in P0]), 'gold', MOUNT, .8))
    for n, (p, (i, j)) in enumerate(zip(P0, g)):
        a = p + [0, 0, .012]
        if s > 0: q = LINES[HELD[(i + 4 * j) % len(HELD)]][1]; lane = .030 + .0065 * j; C = [a, a + [0, .004, .010 + .003 * (3 - j)], [a[0] * 1.02, a[1] + .022, a[2] + .016 + .004 * (3 - j)], [a[0] * 1.3, HY + .125, Z + .034 + .003 * (3 - j)], [q[0], yb - .030, q[1]], [q[0], yb - .012, q[1]]]
        else: t = -1 if i < 2 else 1; C = [a, a + [0, -.004, .010 + .003 * j], [a[0] * 1.05, a[1] - .024, a[2] + .014 + .004 * j], [a[0] * 1.3, HY - .125 - .004 * j, Z + .018 + .004 * j], [t * (.050 + .004 * j), HY - .118 + .003 * i, Z + .002], [t * (.064 + .003 * j), HY - .040, Z - .020 - .004 * i], [t * (.060 + .003 * j), yb - .040, Z - .030 - .004 * i], [t * .050, yb - .001, Z - .036 - .004 * i]]
        cab.append(Q.tube(Q.spline(C, 26 if not QUICK else 14), .00125, 7, caps=False))
for i in HELD: p = LINES[i][1]; parts.append(dress(SMA.moved(rot('x', np.pi), [p[0], yb, p[1]]), 'gold', MOUNT, .8))
for i, (k, p) in enumerate(LINES):
    if i not in HELD: parts.append(dress(ATT.moved(rot('x', np.pi), [p[0], yb - .013, p[1]]), 'brass', MOUNT, .8))
FACE = rot('x', np.pi / 2); lay = lambda g, y0, y1, metal, gl=None, room=MOUNT, bev=0: parts.append(dress(slab(g, y0, y1, bev, 4e-6).moved(FACE, [0, HY, Z]), metal, room, gl))
from shapely.geometry import LineString
hole = box(-.0052, -.0052, .0052, .0052); TR = [LineString([(u * .0042, v * .0056), (u * .0042, v * .0085), (u * .0165, v * .0165), (u * .0165, v * .0262)]) for u in (-1, -.36, .36, 1) for v in (-1, 1)] + [LineString([(u * .0056, v * .0026), (u * .0100, v * .0026), (u * .0150, v * .0050), (u * .0246, v * .0050)]) for u in (-1, 1) for v in (-1, 1)]
lay(box(-.026, -.0275, .026, .0275).difference(hole), 0, .0016, 'black', .45, bev=.0003)
gnd = box(-.0254, -.0269, .0254, .0269).difference(box(-.0055, -.0055, .0055, .0055)).difference(unary_union([t.buffer(.00082, cap_style=2) for t in TR])); dots = [Point(x, y) for x in np.arange(-.0236, .024, .0021) for y in np.arange(-.0252, .026, .0021)]; dots = [d.buffer(.00026, 2) for d in dots if gnd.buffer(-.0006).contains(d) and max(abs(abs(d.x) - .0215), abs(abs(d.y) - .0225)) > .0026]
lay(gnd.difference(unary_union(dots)), .0016, .0018, 'gold', .66); [lay(t.buffer(.00042, cap_style=2), .0016, .0018, 'gold', .70) for t in TR]; parts.append(dress(copies(screw(.0018, .0014, 12), [[u * .0215, 0, v * .0225] for u in (-1, 1) for v in (-1, 1)]).moved(rot('x', np.pi / 2), [0, HY, Z + .0016]), 'steel', MOUNT))
chip = slab(box(-.0050, -.0050, .0050, .0050), 0, .0005, 0, 2e-6).moved(rot('x', np.pi / 2), [0, HY, Z - .0002]); chip.set(col=np.array([.50, .46, .42], F), mem=1, gloss=.74, room=8); parts.append(chip)
k = .0100 / 4.2; etch = []   # (the die's drawing: chip.py's layout in a few strokes, etched dark)
for i, x in enumerate((-.42, 0, .42)):
    etch.append(unary_union([box(x - .214, -.016, x + .214, .056), box(x - .036, -.194, x + .036, .234)]).difference(unary_union([box(x - .19, .008, x + .19, .032), box(x - .012, -.17, x + .012, .21)])))
    p = [(x, .27)]; y = .34
    for j in range(9 - i): s = 1 if (i + j) % 2 else -1; p += [(x + .15 * s, y), (x + .15 * s, y + .078)]; y += .078
    etch.append(LineString(p + [(x, y), (x, 1.38)]).buffer(.013, cap_style=2, join_style=1))
    for a, b, l in (((-1.62, -.36, .90)[i], x - .13, (-.62, -.95, -.86)[i]), ((-.90, .36, 1.62)[i], x + .06, (-.86, -.95, -.62)[i])): etch.append(LineString([(a, -1.9), (a, l - .30), (b, l), (b, -.15)]).buffer(.013, cap_style=2, join_style=1)); etch.append(box(a - .11, -1.95, a + .11, -1.62))
etch.append(LineString([(-1.9, 1.05), (-1.45, 1.05), (-1.30, 1.42), (1.30, 1.42), (1.45, 1.05), (1.9, 1.05)]).buffer(.015, cap_style=2, join_style=1))
from shapely import affinity
e = slab(affinity.scale(unary_union(etch), k, -k, origin=(0, 0)), .0005, .00052, 0, 2e-6).moved(rot('x', np.pi / 2), [0, HY, Z - .0002]); e.set(col=np.array([.035, .040, .060], F), mem=1, gloss=.6, room=8); parts.append(e)
bw = []
for s in range(4):
    for x in np.linspace(-.0045, .0045, 12):
        t = np.linspace(0, 1, 9)[:, None]; a = np.array([x, .0048, .0003]); b = np.array([x + .0004 * (r.random() - .5), .0062, .0018]); W = a + (b - a) * t; W[:, 2:] += (.0011 + .0004 * r.random()) * 4 * t * (1 - t); c, q = [(1, 0), (0, 1), (-1, 0), (0, -1)][s]; bw.append(Q.tube(np.stack([W[:, 0] * c - W[:, 1] * q, W[:, 0] * q + W[:, 1] * c + HY, W[:, 2] + Z], 1), .000055, 4, caps=False))
parts.append(dress(Q.join(bw), 'alu', 8, .75))
parts.append(dress(Q.join(cab), 'steel', COAX, .54))
# above the flange: hoses and cables on their way out
for a, rr, h, mt in ((75, .010, .30, 'black'), (105, .010, .34, 'black'), (180, .009, .32, 'steel'), (0, .009, .28, 'steel')): c = pol(.118, np.radians(a)); add(Q.tube(Q.spline([[c[0], .012, c[1]], [c[0], .10, c[1]], [c[0] * 1.3, .22, c[1] * 1.3], [c[0] * 2.2, h, c[1] * 1.6]], 20), rr, 14, caps=False), mt, 0)
add(at(lathe([(.030, 0), (.044, 0), (.044, .012), (.034, .014), (.034, .30), (0, .30)], 30)), 'steel', 0)

m = Q.join(parts); Q.say('triangles', m.tris, 'corners', len(m.pos)); m.pos = ((m.pos + [0, UP, 0]) * S).astype(F)
sc = Q.Scene([m]); Q.bake(m, sc, [-.52, .74, .43], rays=48 if QUICK else 128, reach=.34, soft=.16, thick=.02, eps=6e-4, key_rays=8 if QUICK else 32); m.set(thin=0); Q.say('baked')
big = {'fridge': m}; u = lambda y: round(float((y + UP) * S), 5)
Q.pack(sys.argv[1], big, extra={'plates': [[u(Y[p[0]]), round(p[2] * S, 5), round(p[3] * S, 5)] for p in PL], 'chip': [0, u(HY), round((Z + .0003) * S, 5), round(.0100 * S, 5)], 'lines': [[round(float(p[0] * S), 4), round(float(p[1] * S), 4)] for _, p in LINES]})
