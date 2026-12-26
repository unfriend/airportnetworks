"""The chip (data/chip.bin): three superconducting qubits in a line, drawn from the published kind of chip they follow (the "Xmon", R. Barends
et al., arXiv 1304.2322: crosses of aluminum on a dark crystal, arms 0.165 mm long and 0.024 mm wide with a gap of 0.024 mm, a winding
readout line at the top, control lines from below), in its board and copper frame, joined by bond wires. A picture of the layout (how far each
point is from the nearest edge, which part it belongs to, how far along its line) and a model of what stands round it.
usage: python chip.py <out.bin> [--quick]
"""
import io, os, sys
import numpy as np
from shapely.geometry import Point, LineString, Polygon, box
from shapely.ops import unary_union
from shapely import affinity
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import kit as Q
from metal import *
QUICK = '--quick' in sys.argv; CH = 4.2; N = 2048; S = .62; r = Q.rng(6)   # (the chip's side, mm; the picture's; units a mm)

# ----------------------------------------------------------- the layout, mm --
QX, QY, ARM, W, G = (-.42, 0, .42), .02, .190, .024, .024   # q2, q1, q0 from the left
def bend(P, rad=.09, n=7):   # a line with round corners
    P = [np.array(p, float) for p in P]; o = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        u, v = (a - b) / np.linalg.norm(a - b), (c - b) / np.linalg.norm(c - b); d = min(rad, np.linalg.norm(a - b) * .5, np.linalg.norm(c - b) * .5); A, C = b + u * d, b + v * d
        for t in np.linspace(0, 1, n): o.append((1 - t) ** 2 * A + 2 * t * (1 - t) * (b * .72 + (A + C) * .14) + t * t * C)
    o.append(P[-1]); return np.array(o)
isle, holes, lines = [], [], []   # (the metal islands with their numbers; what is etched away; the lines' middles with their numbers)
for i, x in enumerate(QX):
    X = unary_union([box(x - ARM, QY - W / 2, x + ARM, QY + W / 2), box(x - W / 2, QY - ARM, x + W / 2, QY + ARM)]).buffer(-.003).buffer(.006).buffer(-.003); isle.append((1 + i, X)); holes.append(X.buffer(G, join_style=2, mitre_limit=2))
def cpw(P, k, w=.013, g=.009, open0=False, open1=False, pad=None):
    L = LineString(P); a = L.buffer(w / 2, cap_style=2); h = L.buffer(w / 2 + g, cap_style=2)
    if open0: h = h.union(Point(P[0]).buffer(w / 2 + g))
    if open1: h = h.union(Point(P[-1]).buffer(w / 2 + g))
    if pad is not None:   # a launch pad at the line's beginning: the line widens into it
        d = np.array(P[1]) - np.array(P[0]); d /= np.linalg.norm(d); n = np.array([-d[1], d[0]]); p = np.array(P[0]); q = lambda u, v: tuple(p + d * u + n * v)
        a = a.union(Polygon([q(-.20, -.065), q(0, -.065), q(.17, -w / 2), q(.17, w / 2), q(0, .065), q(-.20, .065)])); h = h.union(Polygon([q(-.255, -.115), q(0, -.115), q(.17, -w / 2 - g), q(.17, w / 2 + g), q(0, .115), q(-.255, .115)]))
    isle.append((k, a)); holes.append(h); lines.append((k, np.array(P)))
# the readout: a claw round each upper arm, a winding line of its own length, along the feedline
FY = 1.42
for i, x in enumerate(QX):
    y0 = QY + ARM - .055; cl = unary_union([box(x - .068, y0, x - .050, y0 + .105), box(x + .050, y0, x + .068, y0 + .105), box(x - .068, y0 + .090, x + .068, y0 + .108)]); isle.append((10 + i, cl)); holes.append(cl.buffer(.012, join_style=2))
    hw = .150; rows = 10 - i; p = [(x, y0 + .10), (x, y0 + .20)]; y = y0 + .20
    for j in range(rows): s = 1 if (j + i) % 2 else -1; p += [(x + s * hw, y), (x + s * hw, y + .078)]; y += .078
    p += [(x + (.02 if (rows + i) % 2 else -.02) * -1, y), (x + (.02 if (rows + i) % 2 else -.02) * -1, FY - .042), (x + .24, FY - .042)]; cpw(bend(p, .038), 10 + i, .011, .008)
cpw(bend([(-1.80, 1.05), (-1.45, 1.05), (-1.30, FY), (1.30, FY), (1.45, 1.05), (1.80, 1.05)], .12), 13, pad=True); a, h = isle[-1], holes[-1]
P2 = np.array([(1.80, 1.05), (1.63, 1.05)]); isle.append((13, Polygon([(1.60, 1.0435), (1.80, .985), (2.0, .985), (2.0, 1.115), (1.80, 1.115), (1.60, 1.0565)]))); holes.append(Polygon([(1.60, 1.0345), (1.80, .935), (2.055, .935), (2.055, 1.165), (1.80, 1.165), (1.60, 1.0655)]))
# the control lines from below: one for the pulses (it ends beside the lower arm) and one that shifts the qubit (it ends at the arm's tip, by the junctions)
yt = QY - ARM - G; PADS = []
for i, x in enumerate(QX):
    px = (-1.62, -.36, .90)[i]; lane = (-.62, -.95, -.86)[i]
    cpw(bend([(px, -1.80), (px, lane - .42), (x - .13, lane), (x - .13, QY - .110), (x - .062, QY - .110)], .10), 4 + i, open1=True, pad=True); PADS.append((px, -1.80, 4 + i))
    pz = (-.90, .36, 1.62)[i]; lz = (-.86, -.95, -.62)[i]
    cpw(bend([(pz, -1.80), (pz, lz - .42), (x + .10, lz), (x + .10, yt - .105), (x + .013, yt - .075), (x + .013, yt - .006)], .07), 7 + i, open1=False, pad=True); PADS.append((pz, -1.80, 7 + i))
    # the junctions' little loop at the tip of the lower arm
    for s in (-1, 1): isle.append((1 + i, box(x + s * .0085 - .0022, yt - .002, x + s * .0085 + .0022, QY - ARM + .004)))
HO = unary_union(holes)
# marks: a cross in every corner, the names etched by each qubit
for sx in (-1, 1):
    for sy in (-1, 1): c = Point(sx * 1.86, sy * 1.86); HO = HO.union(box(c.x - .07, c.y - .010, c.x + .07, c.y + .010)).union(box(c.x - .010, c.y - .07, c.x + .010, c.y + .07))
SEG = {'2': ['1111', [(0, 2), (1, 2), (1, 1), (0, 1), (0, 0), (1, 0)]], '1': ['', [(.5, 2), (.5, 0)]], '0': ['', [(0, 0), (0, 2), (1, 2), (1, 0), (0, 0)]], 'Q': ['', [(0, 0), (0, 2), (1, 2), (1, 0), (0, 0)]]}
for i, x in enumerate(QX):
    for j, ch in enumerate('Q' + '210'[i]):
        L = LineString([(x + .055 + .052 * j + .030 * u, QY - .125 + .026 * v) for u, v in SEG[ch][1]]).buffer(.0045, cap_style=3, join_style=2); HO = HO.union(L if ch != 'Q' else L.union(LineString([(x + .055 + .018, QY - .125 + .014), (x + .055 + .036, QY - .125 - .010)]).buffer(.0045)))

# ------------------------------------------------------------ its picture --
K = 3 if QUICK else 4; M = N * K if not QUICK else N * 2; px = lambda c: [((p[0] / CH + .5) * M, (.5 - p[1] / CH) * M) for p in c]
def draw(d, g, v, bg=None):
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        if p.is_empty or p.geom_type != 'Polygon': continue
        d.polygon(px(p.exterior.coords), fill=v)
        for h in p.interiors: d.polygon(px(h.coords), fill=bg)
im = Image.new('L', (M, M), 255); d = ImageDraw.Draw(im); draw(d, HO, 0, 255)
for k, g in isle: draw(d, g, 255, 0)
hi = np.asarray(im) > 127; F2 = 2 if M // N > 2 else 1; hi = hi[::F2, ::F2]; q = CH / hi.shape[0]; D = (ndimage.distance_transform_edt(hi) - ndimage.distance_transform_edt(~hi)).astype(np.float32); D = (np.where(hi, D - .5, D + .5)) * q
f = hi.shape[0] // N; D = D.reshape(N, f, N, f).mean((1, 3)); RNG = .064; sdf = np.clip(np.round((D / RNG + .5) * 255), 0, 255).astype(np.uint8); Q.say('distances')
im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im); M = N
for k, g in isle: draw(d, g, k, 0)
lab = np.asarray(im); own = ndimage.binary_dilation(lab > 0, iterations=2); _, ii = ndimage.distance_transform_edt(lab == 0, return_indices=True); ids = lab[ii[0], ii[1]]
# how far along its line each point of a line stands (0 at the pad, 1 at the qubit)
from scipy.spatial import cKDTree
par = np.zeros((N, N), np.float32); yy, xx = np.mgrid[0:N, 0:N]; mx, my = ((xx + .5) / N - .5) * CH, (.5 - (yy + .5) / N) * CH
for k, P in lines:
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(0, L[-1], int(L[-1] / .004)); C = np.stack([np.interp(t, L, P[:, 0]), np.interp(t, L, P[:, 1])], 1); w = (ids == k) & (np.abs(D) < .05); _, j = cKDTree(C).query(np.stack([mx[w], my[w]], 1)); par[w] = t[j] / L[-1]
rgb = np.stack([sdf, (ids * 16 + 8 * own).astype(np.uint8), np.round(par * 255).astype(np.uint8)], 2); PIC = io.BytesIO(); Image.fromarray(rgb).save(PIC, 'WEBP', lossless=True, quality=60 if QUICK else 100, method=3 if QUICK else 6); Q.say('picture', len(PIC.getvalue()))
if QUICK: Image.fromarray(rgb).save(sys.argv[1] + '.png')

# ----------------------------------------------------- what stands round it --
# in tens of metres: a mm is .01 here, the size metal.py's parts are made for
U = .01; parts = []; add = lambda m, metal, gloss=None, room=0: parts.append(dress(m, metal, room, gloss)); TH = .42; H2 = CH / 2; to = lambda g: affinity.scale(g, U, -U, origin=(0, 0))   # (layout x, y -> x, -z)
chip = slab(box(-H2 * U, -H2 * U, H2 * U, H2 * U), -TH * U, 0, .00012); chip.set(col=np.array([.10, .115, .15], F), mem=1, gloss=.86, room=1); parts.append(chip)
HOLE, BRD = H2 + .16, 4.35
add(slab(box(-BRD * U, -BRD * U, BRD * U, BRD * U).difference(box(-HOLE * U, -HOLE * U, HOLE * U, HOLE * U).buffer(.0005, 3)), -.0090, -.0002, 0), 'black', .45)
add(slab(box(-HOLE * 1.05 * U, -HOLE * 1.05 * U, HOLE * 1.05 * U, HOLE * 1.05 * U), -.0095, -.0044, 0), 'copper', .5)
# the board's gold: a ground with a line to each pad
bl = [(np.array([(px_, -HOLE - .08), (px_ * 1.02, -HOLE - .55), (px_ * 1.62, -HOLE - 1.25), (px_ * 1.62, -BRD + .02)]), k) for px_, _, k in PADS] + [(np.array([(s * (HOLE + .08), 1.05), (s * (HOLE + .6), 1.05), (s * (HOLE + 1.2), 1.35), (s * (BRD - .02), 1.35)]), 13) for s in (-1, 1)]
gnd = box(-BRD, -BRD, BRD, BRD).difference(box(-HOLE - .05, -HOLE - .05, HOLE + .05, HOLE + .05)); strips = []; vias = []
for P, k in bl: L = LineString(bend(P, .4)); gnd = gnd.difference(L.buffer(.245, cap_style=2)); strips.append(L.buffer(.125, cap_style=2)); vias += [L.parallel_offset(.36, sd).interpolate(t) for sd in ('left', 'right') for t in np.arange(.1, L.length - .2, .24)]
vias += [Point(x, y) for x in np.arange(-BRD + .25, BRD, .42) for y in np.arange(-BRD + .25, BRD, .42)]; ok = [v for v in vias if gnd.buffer(-.07).contains(v)]; keep = []
for v in ok:
    if all(v.distance(k) > .17 for k in keep): keep.append(v)
gnd = gnd.difference(unary_union([v.buffer(.050, 3) for v in keep])); add(slab(to(gnd), -.0002, .0002, .00006, None, .004), 'gold', .62)
for s in strips: add(slab(to(s), -.0002, .0002, .00006), 'gold', .66)
# the copper frame, its screws
FR = 6.6; fr = box(-FR, -FR, FR, FR).buffer(0).difference(box(-4.05, -4.05, 4.05, 4.05).buffer(-.5).buffer(.5, 6)); add(slab(to(fr), -.0110, .0125, .0016, 4e-5), 'copper', .60)
for x in (-1, 1):
    for y in (-1, 1): add(screw(.0085, .0060, 26).moved(np.eye(3), [x * 5.35 * U, .0125, y * 5.35 * U]), 'steel', .72)
# bond wires: thick and fast all round to hold the ground, three to every line
wires = []
def wire(a, b, h):   # (0.022 mm thick; up at once, over, and down in a long bow, no two alike; pressed flat at both feet)
    a, b = np.array(a), np.array(b); d = (b - a) / np.linalg.norm(b - a); n = np.array([-d[2], 0, d[0]]); t = np.linspace(0, 1, 19)[:, None]; k = .42 + .20 * r.random(); e = .95 + .35 * r.random(); y = h * t ** k * (1 - t) ** e / ((k / (k + e)) ** k * (e / (k + e)) ** e)
    P = a + (b - a) * t + n * (.0007 * (r.random() - .5) * np.sin(np.pi * t)); P[:, 1:2] += y; wires.append(Q.tube(P, .000110, 6, caps=False)); M = np.stack([d, [0, 1, 0], n], 1)
    for c, s in ((a, -1), (b, 1)): add(Q.ball(1, 1).moved((M @ np.diag([.00034, .00007, .00017])).astype(F), c + d * s * .00016), 'alu', .7)
sig = [(p, -1.93, 'b') for p, _, _ in PADS] + [(s * 1.93, 1.05, 's') for s in (-1, 1)]
for p, q, w in sig:
    for j in (-1, 0, 1):
        if w == 'b': wire([(p + j * .038) * U, .0001, 1.92 * U], [(p + j * .055) * U, .0003, (HOLE + .20) * U], .0026 + .0007 * r.random())
        else: sg = np.sign(p); wire([p * U, .0001, (-q + j * .038) * U], [sg * (HOLE + .20) * U, .0003, (-q + j * .055) * U], .0026 + .0007 * r.random())
for s in range(4):
    for x in np.arange(-1.98, 2.0, .118):
        x = x + .05 * (r.random() - .5); near = [abs(x - p) for p, _, w in sig if w == 'b'] if s == 0 else [abs(x - (1.05 if s in (1, 3) else 9))]
        if min(near) < .165: continue
        M4 = [np.eye(2), np.array([[0, 1], [-1, 0]]), -np.eye(2), np.array([[0, -1], [1, 0]])][s]; a = M4 @ [x, 2.03 - .03 * r.random()]; b = M4 @ [x + .09 * (r.random() - .5), HOLE + .15 + .11 * r.random()]; wire([a[0] * U, .0001, a[1] * U], [b[0] * U, .0003, b[1] * U], .0015 + .0013 * r.random())
parts.append(dress(Q.join(wires), 'alu', 0, .8))
# little bridges over the lines keep the ground in one piece
br = Q.tube(Q.spline([[-.030 * U, 0, 0], [-.024 * U, .010 * U, 0], [.024 * U, .010 * U, 0], [.030 * U, 0, 0]], 9), .0034 * U, 4, caps=False, squash=None); B = []
for k, P in lines:
    if k > 13 or k >= 10 and k < 13: continue
    L = LineString(P)
    for t in np.arange(.30, L.length - .12, .17): p, q = np.array(L.interpolate(t).coords[0]), np.array(L.interpolate(t + .01).coords[0]); d = (q - p) / np.linalg.norm(q - p); a = np.arctan2(d[1], d[0]) + np.pi / 2; B.append(br.moved(rot('y', a), [p[0] * U, .00002, -p[1] * U]))
if B: parts.append(dress(Q.join(B), 'alu', 0, .7))
m = Q.join(parts); Q.say('triangles', m.tris, 'corners', len(m.pos)); m.pos = (m.pos * S / U).astype(F)
sc = Q.Scene([m]); Q.bake(m, sc, [-.52, .74, .43], rays=48 if QUICK else 128, reach=.5, soft=.16, thick=.012, eps=6e-4, key_rays=8 if QUICK else 32); m.set(thin=0); Q.say('baked')
Q.pack(sys.argv[1], {'chip': m}, extra={'side': CH * S, 'range': RNG * S, 'qubits': [[round(x * S, 5), round(-QY * S, 5)] for x in QX], 'pads': [[round(x * S, 4), round(-y * S, 4), k] for x, y, k in PADS], 'arm': ARM * S}, more={'sdf': np.frombuffer(PIC.getvalue(), np.uint8)}); Q.say('written')
