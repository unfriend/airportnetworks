# The arrivals hall itself: its steel, glass frames, columns, board, signs, belt, trolleys, benches, trees, all with the light that lies on them worked out by rays,
# once for a winter evening under its lamps (.. aCol) and once for a pale morning with a low sun through the roof (.. aDay); the floor's light as two pictures; what one
# sees through the big window, two pictures. Everything is made here from numbers, nothing is taken from anywhere. Metres, SPEC.md's TERMINAL. Writes data/hallplace.bin.
#   node tools/forms/python.mjs packages/infection/src/models/hall-place.py        (about two minutes)
import sys, os, json, gzip, struct, time, io
HERE = os.path.dirname(os.path.abspath(__file__))
import numpy as np
from scipy.spatial import cKDTree
from embreex import rtcore_scene as rs, mesh_construction as mc
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import gaussian_filter
OUT = os.environ.get('HALL_DATA', os.path.join(HERE, '..', '..', 'data')) + '/'; ONLY = os.environ.get('HALL_ONLY', '')
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def lin(h): return np.array([(lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
rnd = np.random.default_rng(11); X0, X1, Z0, Z1 = -42, 42, -34, 26; roof = lambda x: 17 - 2 * (np.asarray(x) / 42.) ** 2
COLX = (-27, -9, 9, 27); WHITE, STEEL, DARK, WOOD, RUBBER = (lin(c) for c in ('#dcdad4', '#aeb2b4', '#2b2d31', '#9a7148', '#1b1c1e'))

# ============================================================ building blocks: lists of flat faces, each with its colour, own light and picture ==
V, F, COL, EMI, UV, no = [], [], [], [], [], 0
def add(v, f, col, emi=(0, 0, 0), uv=None):
    global no
    v = np.asarray(v, float); V.append(v); F.append(np.asarray(f, int) + no); no += len(v); COL.append(np.broadcast_to(np.asarray(col, float), v.shape)); EMI.append(np.broadcast_to(np.asarray(emi, float), v.shape)); UV.append(np.full((len(v), 2), -1.) if uv is None else np.asarray(uv, float))
def quad(a, b, c, d, col, emi=(0, 0, 0), uv=None, nu=1, nv=1):   # a b c d counter-clockwise from the front
    a, b, c, d = (np.asarray(q, float) for q in (a, b, c, d)); s, t = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); s, t = s.ravel()[:, None], t.ravel()[:, None]; v = (a * (1 - s) + b * s) * (1 - t) + (d * (1 - s) + c * s) * t; i = (np.arange(nv)[:, None] * (nu + 1) + np.arange(nu)).ravel(); f = np.concatenate([np.stack([i, i + 1, i + nu + 2], 1), np.stack([i, i + nu + 2, i + nu + 1], 1)])
    if uv is not None: u0, v0, u1, v1 = uv; uv = np.concatenate([u0 + (u1 - u0) * s, v1 + (v0 - v1) * t], 1)
    add(v, f, col, emi, uv)
def box(x0, y0, z0, x1, y1, z1, col, emi=(0, 0, 0), skip='', turn=None, step=99.):
    p = lambda i, j, k: np.array([(x0, x1)[i], (y0, y1)[j], (z0, z1)[k]], float); n = lambda l: max(1, int(np.ceil(l / step))); a, b, c = n(abs(x1 - x0)), n(abs(y1 - y0)), n(abs(z1 - z0)); m = len(V)
    for k, q, u, w in (('z', [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], a, b), ('Z', [p(1, 0, 0), p(0, 0, 0), p(0, 1, 0), p(1, 1, 0)], a, b), ('x', [p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1)], c, b), ('X', [p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)], c, b), ('y', [p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0)], a, c), ('Y', [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], a, c)):
        if k not in skip: quad(*q, col, emi, nu=u, nv=w)
    if turn: spin(m, *turn)
def spin(m, at, yaw):   # what has been added since m, turned about an upright line
    c, s = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
    for i in range(m, len(V)): q = V[i] - np.array([at[0], 0, at[1]]); V[i] = np.stack([q[:, 0] * c + q[:, 2] * s, q[:, 1], -q[:, 0] * s + q[:, 2] * c], 1) + np.array([at[0], 0, at[1]])
def tube(P, r, col, k=6, cap=False, emi=(0, 0, 0), closed=False):   # along a line of points
    P = np.asarray(P, float); r = np.broadcast_to(np.asarray(r, float), (len(P),)); T = np.gradient(P, axis=0) if not closed else np.roll(P, -1, 0) - np.roll(P, 1, 0); T = unit(T); a = np.array([0, 1., 0]) if abs(T[0, 1]) < .9 else np.array([1., 0, 0]); R = []
    for i in range(len(P)): u = unit(a - T[i] * (a @ T[i])); a = u; w = np.cross(T[i], u); q = np.arange(k) / k * 2 * np.pi; R.append(P[i] + r[i] * (np.cos(q)[:, None] * u + np.sin(q)[:, None] * w))
    n = len(P); f = []
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        for q in range(k): a_, b_, c_, d_ = i * k + q, i * k + (q + 1) % k, j * k + (q + 1) % k, j * k + q; f += [[a_, b_, c_], [a_, c_, d_]]
    if cap: f += [[0, q + 1, q] for q in range(1, k - 1)] + [[(n - 1) * k, (n - 1) * k + q, (n - 1) * k + q + 1] for q in range(1, k - 1)]
    add(np.concatenate(R), f, col, emi)
def round_(x, y, z, prof, col, k=24, emi=(0, 0, 0)):   # turned on a lathe: prof [(radius, height) ..]
    q = np.arange(k) / k * 2 * np.pi; v = np.concatenate([np.stack([x + r * np.cos(q), np.full(k, y + h), z - r * np.sin(q)], 1) for r, h in prof]); f = []
    for i in range(len(prof) - 1):
        for j in range(k): a, b = i * k + j, i * k + (j + 1) % k; f += [[a, b, b + k], [a, b + k, a + k]]
    add(v, f, col, emi)
def pillow(x0, y0, z0, x1, y1, z1, r, col, turn=None, k=2):   # a box with its edges rounded (cases, cushions)
    c, h = np.array([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]), np.array([x1 - x0, y1 - y0, z1 - z0]) / 2; m = len(V)
    for ax in range(3):
        for sg in (-1, 1):
            u, w = (ax + 1) % 3, (ax + 2) % 3; g = lambda H: np.unique(np.concatenate([-H + r * (1 - np.cos(np.linspace(0, np.pi / 2, k + 1))) * 1, H - r * (1 - np.cos(np.linspace(0, np.pi / 2, k + 1)))])); a, b = np.meshgrid(g(h[u]), g(h[w])); p = np.zeros((a.size, 3)); p[:, ax] = sg * h[ax]; p[:, u] = a.ravel(); p[:, w] = b.ravel(); core = np.clip(p, -(h - r), h - r); p = core + unit(p - core) * r + c; n = a.shape[1]; q = np.arange(a.size).reshape(a.shape); A, B, C, D = (q[i].ravel() for i in ((slice(0, -1), slice(0, -1)), (slice(0, -1), slice(1, None)), (slice(1, None), slice(1, None)), (slice(1, None), slice(0, -1)))); f = np.concatenate([np.stack([A, B, C], 1), np.stack([A, C, D], 1)]); add(p, f if sg > 0 else f[:, ::-1], col)
    if turn: spin(m, *turn)

# ============================================================ letters and signs (one picture, 1024 x 1024; white dot at the top left) ==
SG = Image.new('RGB', (1024, 1024), (9, 10, 12)); dr = ImageDraw.Draw(SG); dr.rectangle([0, 0, 7, 7], fill=(255, 255, 255)); FN = next(p for p in (os.path.join(HERE, '..', '..', '..', '..', 'fonts', 'B612-Bold.ttf'), '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') if os.path.exists(p)); font = lambda s: ImageFont.truetype(FN, s)
def board():
    y = 24; dr.text((40, y), 'Arrivals', font=font(50), fill=(250, 250, 245)); dr.text((985, y + 6), '18:20', font=font(44), fill=(250, 250, 245), anchor='ra'); y += 76
    for t, c, b, s, k in (('17:25', 'Lisbon', '4', 'Luggage', 0), ('17:40', 'Chicago', '7', 'Landed', 1), ('17:55', 'Helsinki', '2', 'Landed', 1), ('18:05', 'Lagos', '5', 'Landed', 1), ('18:30', 'Mexico City', '7', 'On time', 0), ('18:35', 'Zurich', '3', 'Delayed', 2), ('18:50', 'Singapore', '6', 'On time', 0)):
        dr.rectangle([20, y - 3, 1004, y + 47], fill=(20, 22, 27) if (y // 56) % 2 else (13, 14, 18)); f = font(33); a = (255, 196, 92); dr.text((40, y), t, font=f, fill=a); dr.text((190, y), c, font=f, fill=(245, 243, 236)); dr.text((640, y), b, font=f, fill=a); dr.text((985, y), s, font=f, fill=[(210, 210, 205), (150, 214, 160), (255, 160, 80)][k], anchor='ra'); y += 56
    return (12 / 1024, 12 / 1024, 1012 / 1024, 500 / 1024)
BOARD = board()
def icon(x, y, s, what, c=(245, 245, 240)):
    p = lambda *q: [(x + a * s, y + b * s) for a, b in q]
    if what == 'arrow': dr.line(p((.15, .5), (.85, .5)), fill=c, width=int(s * .1)); dr.line(p((.55, .2), (.85, .5), (.55, .8)), fill=c, width=int(s * .1), joint='curve')
    if what == 'back': dr.line(p((.85, .5), (.15, .5)), fill=c, width=int(s * .1)); dr.line(p((.45, .2), (.15, .5), (.45, .8)), fill=c, width=int(s * .1), joint='curve')
    if what == 'case': dr.rounded_rectangle([x + .15 * s, y + .34 * s, x + .85 * s, y + .84 * s], s * .07, fill=c); dr.arc([x + .34 * s, y + .16 * s, x + .66 * s, y + .5 * s], 180, 360, fill=c, width=int(s * .08))
    if what == 'cup': dr.pieslice([x + .15 * s, y + .05 * s, x + .7 * s, y + .8 * s], 0, 180, fill=c); dr.arc([x + .58 * s, y + .42 * s, x + .88 * s, y + .68 * s], -90, 90, fill=c, width=int(s * .07)); dr.line(p((.12, .88), (.76, .88)), fill=c, width=int(s * .07))
    if what == 'train': dr.rounded_rectangle([x + .22 * s, y + .1 * s, x + .78 * s, y + .74 * s], s * .12, fill=c); dr.rectangle([x + .32 * s, y + .22 * s, x + .68 * s, y + .44 * s], fill=(20, 40, 66)); dr.line(p((.3, .76), (.18, .94)), fill=c, width=int(s * .07)); dr.line(p((.7, .76), (.82, .94)), fill=c, width=int(s * .07))
def sign(y, things):
    dr.rectangle([12, y, 1012, y + 112], fill=(20, 40, 66)); x = 40
    for t in things:
        if t in ('arrow', 'back', 'case', 'cup', 'train'): icon(x, y + 14, 84, t); x += 104
        else: dr.text((x, y + 24), t, font=font(56), fill=(245, 245, 240)); x += dr.textlength(t, font=font(56)) + 46
    return (12 / 1024, y / 1024, 1012 / 1024, (y + 112) / 1024)
S1, S2 = sign(520, ['back', 'Exit', 'train', 'Trains']), sign(650, ['case', 'Luggage', 'cup', 'arrow'])

# ============================================================ the building ==
def lattice(z):   # a slim truss across the hall
    n = 28; x = np.linspace(X0, X1, n + 1); top = roof(x) - .12; low = roof(x) - 1.15 - .35 * (1 - (x / 42) ** 2); r = .045
    for i in range(0, n, 2): tube([[x[i], top[i], z], [x[i + 2], top[i + 2], z]], .06, WHITE, 3); tube([[x[i], low[i], z], [x[i + 2], low[i + 2], z]], .055, WHITE, 3)
    for i in range(n): a, b = (top, low) if i % 2 else (low, top); tube([[x[i], a[i], z], [x[i + 1], b[i + 1], z]], .026, WHITE, 3)
def building():
    for z in range(-32, 25, 8): lattice(z)
    for x in np.arange(-42, 43, 6): z = [Z0, Z1]; box(x - .05, float(roof(x)) - .10, z[0], x + .05, float(roof(x)) + .05, z[1], WHITE, step=12)
    for z in np.arange(-34, 27, 6):   # glazing bars across; the open pane stands between them
        for i in range(14): x = -42 + 6 * i; tube([[x, float(roof(x)) + .02, z], [x + 6, float(roof(x + 6)) + .02, z]], .035, WHITE, 4)
    for x in np.arange(-42, 43, 3.): w = .09 if x % 6 else .15; box(x - w / 2, 0, Z0 - .05, x + w / 2, float(roof(x)), Z0 + (.22 if x % 6 else .42), WHITE, skip='Y', step=5)   # the great window's posts and rails
    for y in (3.2, 6.4, 9.6, 12.8): box(X0, y - .04, Z0 - .02, X1, y + .04, Z0 + .16, WHITE, skip='Xx', step=6)
    box(X0, 0, Z0 - .05, X1, .16, Z0 + .3, STEEL, step=12)
    for x in COLX:   # columns that open like a hand under the trusses
        for z in (-24, -8, 8, 24):
            if (x, z) in ((9, 24), (-9, 8), (9, 8)): continue
            h = float(roof(x)) - 5.2; round_(x, 0, z, [(.34, 0), (.34, .05), (.17, .07), (.19, 2.2), (.17, h)], WHITE, 10)
            for dx, dz in ((-2.6, -2), (2.6, -2), (-2.6, 2), (2.6, 2)): tube([[x, h - .1, z], [x + dx * .5, h + 2, z + dz * .5], [x + dx, float(roof(x + dx)) - 1.3, z + dz]], [.085, .07, .05], WHITE, 4)
    wall = lin('#cfc8bc')
    for s in (-1, 1):   # the two sides: pale panels, glass above them, two exits each
        x = 42 * s; P = lambda z, y: [x, y, z]; q = lambda z0, z1, y0, y1, c, e=(0, 0, 0), nu=8, nv=3: quad(*((P(z0, y0), P(z1, y0), P(z1, y1), P(z0, y1)) if s > 0 else (P(z1, y0), P(z0, y0), P(z0, y1), P(z1, y1))), c, e, nu=nu, nv=nv)
        for a, b in ((-34, -20), (-14, 6), (12, 26)): q(a, b, 0, 5.2, wall, nu=int(b - a), nv=5)
        for a in (-20, 6): q(a, a + 6, 3.2, 5.2, wall, nu=6, nv=2); q(a, a + 6, 0, 3.2, (.01, .012, .015), (.030, .028, .026)); box(x - .1, 0, a + 2.95, x + .1, 3.2, a + 3.05, STEEL); box(x - .12, 3.1, a, x + .12, 3.3, a + 6, STEEL)
        for z in range(-34, 27, 4): box(x - .08, 5.2, z - .05, x + .08, 15, z + .05, WHITE, step=5)
        box(x - .15, 5.1, Z0, x + .15, 5.35, Z1, WHITE, step=4)
    # behind you: where the arriving come out
    q = lambda a, b, y0, y1, c, e=(0, 0, 0), nu=8, nv=3, uv=None: quad([b, y0, Z1], [a, y0, Z1], [a, y1, Z1], [b, y1, Z1], c, e, uv, nu, nv)
    q(-42, -11, 0, 6, wall, nu=24, nv=6); q(11, 42, 0, 6, wall, nu=24, nv=6); q(-11, 11, 3.4, 6, lin('#1f2f44'), nu=14, nv=3); q(-42, 42, 6, 15, lin('#a9a59c'), nu=42, nv=8)
    for a in (-10.5, -3.5, 3.5): q(a, a + 7, 0, 3.4, (.02, .02, .02), (.42, .36, .28), nu=2, nv=2); box(a + 3.44, 0, 25.85, a + 3.56, 3.4, 26, STEEL); box(a - .08, 0, 25.8, a + .08, 3.4, 26, STEEL); box(a, .9, 25.9, a + 7, 1.0, 25.98, STEEL)
    q(-4.2, 4.2, 4.1, 5.05, (0, 0, 0), (.9, .9, .9), 1, 1, S2)
def lamps():   # warm lamps on long threads, in clusters: pools, not an even light
    L = []
    for i, x in enumerate(np.arange(-36, 37, 9.)):
        for j, z in enumerate(np.arange(-29, 24, 7.5)):
            w = .55 + .45 * np.sin(i * 1.9 + j * 2.6 + .4); w = w if w > .28 else 0
            if abs(x) < 1 and abs(z) < 5: w = 1.05
            if w: y = 8.6 + 1.3 * np.sin(i * 2.1 + j * 1.3); L.append((x, y, z + 1.2 * np.sin(i * 3.), w)); x_, z_ = L[-1][0], L[-1][2]; round_(x_, y, z_, [(.30, 0), (.25, .13), (.03, .26)], DARK, 8); add(np.array([[x_ + .27 * np.cos(q), y + .015, z_ + .27 * np.sin(q)] for q in np.arange(8) / 8 * 2 * np.pi]), [[0, k, k + 1] for k in range(1, 7)], (0, 0, 0), np.array([2.6, 1.95, 1.2]) * (.5 + .5 * w)); tube([[x_, y + .25, z_], [x_, float(roof(x_)) - 1, z_]], .012, DARK, 3)
    return np.array(L)
def furniture():
    # the board and the signs hang on thin rods
    def hang(x, y, z, w, h, uv, yaw=0): m = len(V); box(x - w / 2 - .06, y - .06, z - .09, x + w / 2 + .06, y + h + .06, z + .09, DARK); quad([x - w / 2, y, z + .135], [x + w / 2, y, z + .135], [x + w / 2, y + h, z + .135], [x - w / 2, y + h, z + .135], (0, 0, 0), (1.1, 1.1, 1.1), uv); quad([x + w / 2, y, z - .135], [x - w / 2, y, z - .135], [x - w / 2, y + h, z - .135], [x + w / 2, y + h, z - .135], (0, 0, 0), (1.1, 1.1, 1.1), uv); [tube([[x + s * w * .4, y + h, z], [x + s * w * .4, float(roof(x)) - 1.2, z]], .015, STEEL, 3) for s in (-1, 1)]; yaw and spin(m, (x, z), yaw)
    hang(-7.6, 3.5, -11, 5.4, 2.64, BOARD, 8); hang(7.8, 4.3, -15, 6.2, .70, S1, -6); hang(-16, 4.4, 3, 6.2, .70, S2, 30)
    # the belt, with cases
    def ring(t): t = t % 1 * (2 * 9 + 2 * np.pi * 1.55); r = 1.55; return (np.array([-4.5 + t, r]), 0) if t < 9 else ((np.array([4.5 + r * np.sin((t - 9) / r), r * np.cos((t - 9) / r)]), -np.degrees((t - 9) / r)) if t < 9 + np.pi * r else ((np.array([4.5 - (t - 9 - np.pi * r), -r]), 180) if t < 18 + np.pi * r else (np.array([-4.5 - r * np.sin((t - 18 - np.pi * r) / r), -r * np.cos((t - 18 - np.pi * r) / r)]), 180 - np.degrees((t - 18 - np.pi * r) / r))))
    def band(o, h, col, off): m = len(V); P = np.array([(lambda p: [p[0], 0, p[1]])(ring(t)[0]) for t in np.linspace(0, 1, 48, endpoint=False)]); T = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0)); N = np.stack([-T[:, 2], T[:, 1] * 0, T[:, 0]], 1); k = 48; A = [P + N * a + np.array([0, b, 0]) for a, b in o]; v = np.concatenate(A); f = []; [f.extend([[i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k], [i * k + j, (i + 1) * k + (j + 1) % k, (i + 1) * k + j]]) for i in range(len(o) - 1) for j in range(k)]; add(v, f, col); V[-1][:] = V[-1] + np.array(off)
    m = len(V); band([(.62, 0), (.62, .30), (.50, .36)], 0, STEEL, (17, 0, -19)); band([(.50, .36), (-.50, .36)], 0, RUBBER, (17, 0, -19)); band([(-.50, .36), (-.60, .36), (-.60, .8)], 0, STEEL, (17, 0, -19)); cols = ['#7b2f33', '#2f4a63', '#33353a', '#b79a56', '#51685a', '#8a8d90', '#a5533a', '#3d3a55']
    for i in range(13): p, a = ring((i + .3 * rnd.random()) / 13); w, h, d = .42 + .22 * rnd.random(), .62 + .16 * rnd.random(), .26; lie = rnd.random() < .5; w, h, d = (w, .27, .62) if lie else (w, h, d); x, z = 17 + p[0], -19 + p[1]; pillow(x - w / 2, .37, z - d / 2, x + w / 2, .37 + h, z + d / 2, .05, lin(cols[i % 8]), ((x, z), a + 14 * (rnd.random() - .5)), 1)
    spin(m, (17, -19), -24)
    # trolleys, one in the other
    def trolley(x, z): 
        for s in (-1, 1): tube([[x + s * .26, .12, z + .48], [x + s * .24, .14, z - .42], [x + s * .27, .55, z - .5], [x + s * .27, 1.02, z - .56]], .014, STEEL, 4); round_(x + s * .26, .0, z + .45, [(.055, .0), (.055, .1)], RUBBER, 6); round_(x + s * .26, .0, z - .4, [(.055, .0), (.055, .1)], RUBBER, 6)
        tube([[x - .27, 1.02, z - .56], [x + .27, 1.02, z - .56]], .02, lin('#a8322c') * .0 + DARK, 5); box(x - .25, .15, z - .42, x + .25, .17, z + .46, STEEL); box(x - .25, .62, z - .56, x + .25, .86, z - .53, STEEL)
    m = len(V); [trolley(-15, -3 - .26 * i) for i in range(9)]; spin(m, (-15, -4), 62); m = len(V); trolley(-11.6, -6.5); pillow(-11.85, .18, -6.75, -11.35, .5, -6.05, .05, lin('#2f4a63'), None, 1); pillow(-11.8, .5, -6.7, -11.4, .78, -6.1, .05, lin('#7b2f33'), None, 1); spin(m, (-11.6, -6.5), 200)
    # benches
    def bench(x, z, yaw, n=4):
        m = len(V); w = .62
        for i in range(n): a = x - n * w / 2 + i * w; box(a + .02, .40, z - .25, a + w - .02, .47, z + .25, lin('#39424c')); box(a + .02, .50, z - .31, a + w - .02, .92, z - .25, lin('#39424c'))
        box(x - n * w / 2, .33, z - .04, x + n * w / 2, .39, z + .04, STEEL)
        for s in (-.36, .36): tube([[x + s * n * w, .33, z], [x + s * n * w, .03, z]], .03, STEEL, 6); box(x + s * n * w - .03, 0, z - .3, x + s * n * w + .03, .03, z + .3, STEEL)
        spin(m, (x, z), yaw)
    for q in ((-5.2, -20.5, 4), (-9.4, -20.6, -3), (6.4, -9.4, 196, 3), (-22, -11, 90), (-22, -15, 90), (24, -4, -90), (24, 0, -90), (-7, 14, 180), (9, 15, 170)): bench(*q)
    # a coffee stand, warm, on the left
    m = len(V); box(-31, 0, -21, -25, 1.12, -20.4, WOOD, step=1); box(-31.1, 1.12, -21.2, -24.9, 1.18, -20.2, DARK, step=1.5); box(-31, 0, -24, -25, 3.0, -23.8, DARK, step=1.5); box(-31.1, 3.0, -24.1, -24.9, 3.2, -20.1, DARK, step=2); quad([-31, 2.96, -20.3], [-31, 2.96, -23.7], [-25, 2.96, -23.7], [-25, 2.96, -20.3], (0, 0, 0), (1.5, 1.05, .6))
    for y in (1.5, 2.0, 2.5): box(-30.6, y, -23.8, -25.4, y + .03, -23.5, WOOD, step=2); [round_(-30.4 + .2 * i + .05 * rnd.random(), y + .03, -23.65, [(.04, 0), (.045, .1 + .12 * rnd.random()), (.02, .24)], lin(cols[rnd.integers(8)]), 4) for i in range(25) if rnd.random() < .6]
    box(-29.6, 1.18, -20.9, -28.7, 1.62, -20.5, STEEL); spin(m, (-28, -22), 24)
    for i, (x, z) in enumerate(((-24.4, -14.8), (-20.6, -18.2), (-25.8, -11.5))): round_(x, 0, z, [(.22, 0), (.22, .02), (.03, .04), (.03, 1.04)], DARK, 10); round_(x, 1.04, z, [(.02, 0), (.32, 0), (.32, .03), (0, .03)], WOOD, 18)
    # bins, a low rail
    for x, z in ((-9, -9.6), (12.4, -7.4), (27.6, -14)): round_(x, 0, z, [(.2, 0), (.21, .85), (.17, .9), (0, .9)], STEEL, 14)
def tree(x, z, h, seed):   # an olive in a round tub
    r = np.random.default_rng(seed); round_(x, 0, z, [(.46, 0), (.62, .62), (.62, .66), (.55, .66), (.54, .58), (0, .58)], lin('#c9c2b6'), 20); bark = lin('#6b5c4a'); tips = []
    def limb(p, d, l, w, g):
        q = [p]; 
        for _ in range(4): d = unit(d + .22 * (r.random(3) - .5) + np.array([0, .05, 0])); q.append(q[-1] + d * l / 4)
        tube(q, np.linspace(w, w * .6, 5), bark, 4 if g < 2 else 3)
        if g == 2: tips.extend(q[1:]); return
        for i in range(3 if g else 5): a = r.random() * 6.28; limb(q[-1] if i else q[3], unit(d * .55 + np.array([np.cos(a), .25 + .5 * r.random(), np.sin(a)]) * .75), l * (.55 + .2 * r.random()), w * .6, g + 1)
    limb(np.array([x, .55, z]), np.array([0, 1., 0]), h * .42, .05, 0); P = np.array(tips); n = 440; c = P[r.integers(len(P), size=n)] + r.normal(size=(n, 3)) * .13; d = unit(r.normal(size=(n, 3)) + [0, .3, 0]); s = unit(np.cross(d, r.normal(size=(n, 3)))); l = (.05 + .05 * r.random(n))[:, None]; v = np.stack([c - d * l, c + s * l * .3, c + d * l, c - s * l * .3], 1).reshape(-1, 3); i = np.arange(n)[:, None] * 4; col = np.repeat(lin('#5d6b45') * (.6 + .9 * r.random((n, 1))), 4, 0); add(v, np.concatenate([i + [0, 1, 2], i + [0, 2, 3]]), col)
def fir(x, z, h):   # a tall fir with small warm lamps: it is winter
    r = np.random.default_rng(5); round_(x, 0, z, [(.7, 0), (.7, .5), (.62, .5), (0, .46)], lin('#8d3b32'), 20); tube([[x, .4, z], [x, h, z]], [.09, .015], lin('#4a3a2c'), 5); n = 1150; t = r.random(n) ** 1.25; y0 = .75 + t * (h - .85); tier = np.floor(y0 / .42) * .42 + .1; y = .35 * y0 + .65 * tier; a = r.random(n) * 6.28; a = np.round(a / .45 + tier * 3) * .45 + .16 * r.normal(size=n); R1 = (1.02 - t) * h * .235; q = r.random(n) ** .6; R = R1 * q; c = np.stack([x + R * np.cos(a), y - R * .30 + .05, z + R * np.sin(a)], 1); d = unit(np.stack([np.cos(a), -.32 + .12 * r.normal(size=n), np.sin(a)], 1) + .16 * r.normal(size=(n, 3))); s = unit(np.cross(d, [0, 1., 0]) + .25 * r.normal(size=(n, 3))); l = (.13 + .17 * (1 - t))[:, None] * (1 + .3 * r.random((n, 1))); v = np.stack([c - d * l, c + s * l * .42 - d * l * .2, c + d * l, c - s * l * .42 - d * l * .2], 1).reshape(-1, 3); i = np.arange(n)[:, None] * 4; add(v, np.concatenate([i + [0, 1, 2], i + [0, 2, 3]]), np.repeat(lin('#3b5236') * (.35 + 1.1 * q[:, None] * (.7 + .5 * r.random((n, 1)))), 4, 0))
    n = 170; t = r.random(n) ** 1.3; y = .9 + t * (h - 1.0); a = r.random(n) * 6.28; R = (1 - t) * h * .235 + .06; c = np.stack([x + R * np.cos(a), y - R * .24, z + R * np.sin(a)], 1); o = np.array([[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1.]]) * .030; f = np.array([[0, 1, 3], [0, 2, 1], [0, 3, 2], [1, 2, 3]]); add((c[:, None] + o).reshape(-1, 3), (np.arange(n)[:, None, None] * 4 + f).reshape(-1, 3), (0, 0, 0), np.repeat(np.array([3.2, 1.9, .75]) * (.6 + .6 * r.random((n, 1))), 4, 0))


# ============================================================ light ==
SUN = unit(np.array([-.62, .56, .58]))
class Rays:
    def __init__(s, v, f): s.s = rs.EmbreeScene(); s.m = mc.TriangleMesh(s.s, v[f].astype(np.float32))
    def far(s, o, d): return s.s.run(o.astype(np.float32), d.astype(np.float32), query='DISTANCE')
def light(R, LP, p, n, k=48, back=False):   # -> what falls on a place: evening, day (rgb each, 1: a white sheet as bright as white)
    o = p + n * .012; E = np.zeros((len(p), 3)); D = np.zeros((len(p), 3)); warm = np.array([1., .74, .46])
    for x, y, z, w in LP:
        d = np.array([x, y, z]) - p; l2 = (d * d).sum(1); l = np.sqrt(l2); u = d / l[:, None]; c = (n * u).sum(1); c = np.abs(c) if back else np.maximum(c, 0); down = np.maximum(u[:, 1], 0) ** 7; q = w * 66 * c * down / (l2 + .3); i = np.flatnonzero(q > .004)
        if len(i): vis = R.far(o[i] + 0, u[i]) > l[i] - .45; E[i] += (q[i] * vis)[:, None] * warm
    g = np.random.default_rng(3); u = (np.arange(k) + .5) / k; a = np.arange(k) * 2.399963; h = np.stack([np.sqrt(u) * np.cos(a), np.sqrt(u) * np.sin(a), np.sqrt(1 - u)], 1); t = unit(np.cross(n, np.where(np.abs(n[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]]))); b = np.cross(n, t); w = g.random(len(p)) * 6.283
    for q in h:
        c, s = np.cos(w), np.sin(w); d = t * (q[0] * c - q[1] * s)[:, None] + b * (q[0] * s + q[1] * c)[:, None] + n * q[2]; f = R.far(o, d); free = f > 200   # out through the glass, or how near what it meets is
        up = np.clip(d[:, 1], 0, 1)[:, None]; near = np.clip(np.minimum(f, 4) / 4, 0, 1)[:, None] ** .7; far = (d[:, 2] < -.2)[:, None]
        E += np.where(free[:, None], np.array([.022, .040, .080]) * (1 + .6 * far), np.array([.050, .037, .026]) * near) / k; D += np.where(free[:, None], np.array([.66, .69, .74]) * (.55 + .75 * up), np.array([.34, .32, .29]) * near) / k
    j = np.flatnonzero((n @ SUN > 0) | back); T = unit(np.cross(SUN, [0, 1, 0])); B = np.cross(SUN, T); m = 14
    for i in range(m): q = .30 * np.sqrt((i + .5) / m); d = unit(SUN + T * q * np.cos(i * 2.4) + B * q * np.sin(i * 2.4)); f = R.far(o[j], np.repeat(d[None], len(j), 0)); y = p[j] + d * ((15.6 - p[j][:, 1]) / d[1])[:, None]; ok = (f > 200) & (np.abs(y[:, 0]) < 42) & (y[:, 2] < 26); D[j] += (ok * np.abs(n[j] @ d) / m)[:, None] * np.array([.34, .27, .17])
    # lamps on the columns' heads that light the roof from below: white steel reads as white; by day the pale floor does it
    hi = np.clip((p[:, 1] - 5.5) / 4, 0, 1); under = .62 - .38 * n[:, 1]; near = np.zeros(len(p))
    for cx in COLX:
        for cz in (-24, -8, 8, 24): near += np.exp(-((p[:, 0] - cx) ** 2 + (p[:, 2] - cz) ** 2) / 60)
    E += (hi * under * (.05 + .30 * np.minimum(near, 1.2)))[:, None] * np.array([1., .80, .58]); D += (hi * under * .30)[:, None] * np.array([1., .98, .93])
    return E, D


# ============================================================ what the window shows ==
def outside(day):   # 2048 x 512: 84 m of glass and 21 m up, seen from about where the two stand: low winter fog, and what stands in it, fainter and softer the further off it is
    W, H = 2048, 512; y, x = np.mgrid[0:H, 0:W].astype(np.float32); y = (H - .5 - y) / H * 21; x = (x + .5) / W * 84 - 42; hz = 1.8; r = np.random.default_rng(8); up = np.clip((y - hz) / 19, 0, 1)[..., None]; n = lambda s: (lambda a: (a - a.mean()) / a.std())(gaussian_filter(r.random((H, W)).astype(np.float32), s, mode=('nearest', 'wrap')))[..., None]; drift = .6 * n((22, 90)) + .4 * n((9, 40))
    if day: im = np.array([.80, .80, .79]) * (1 - .10 * up) + np.exp(-((x + 14) / 17) ** 2 - ((y - 9) / 9) ** 2)[..., None] * np.array([.16, .13, .07]); im = im * (1 + .025 * drift); ga = np.clip((hz - y) / hz, 0, 1)[..., None]; im = np.where(y[..., None] < hz, im * (1 - ga ** .7 * .42), im)
    else: im = np.array([.021, .030, .055]) * (1 - .45 * up) + np.exp(-up * 7) * np.array([.040, .026, .017]); im = im * (1 + .16 * drift); ga = np.clip((hz - y) / hz, 0, 1)[..., None]; im = np.where(y[..., None] < hz, im * (1 - .45 * ga ** .5), im)
    air = im.copy(); far = lambda d: 38 / (38 + d); at = lambda px, h, d: (px * far(d), hz + (h - hz) * far(d)); see = lambda d: np.exp(-d / (34 if day else 40.))
    def bare(d, a0, h, seed):   # a bare tree: a few forks
        q = np.random.default_rng(seed); L = []
        def grow(x0, y0, an, l, w, k): x1, y1 = x0 + np.sin(an) * l, y0 + np.cos(an) * l; L.append((x0, y0, x1, y1, w)); [grow(x1, y1, an + q.normal() * .16 + s_ * (.22 + .3 * q.random()), l * (.66 + .2 * q.random()), w * .64, k - 1) for s_ in ((-1, 1) if q.random() < .75 else (-1, 0, 1))] if k else None
        grow(0, 0, .03, h * .27, h * .026, 6); c = Image.new('L', (W * 2, H * 2), 0); g = ImageDraw.Draw(c)
        for x0, y0, x1, y1, w in L: (X0_, Y0_), (X1_, Y1_) = at(a0 + x0, y0, d), at(a0 + x1, y1, d); g.line([(X0_ + 42) / 84 * W * 2, (1 - Y0_ / 21) * H * 2, (X1_ + 42) / 84 * W * 2, (1 - Y1_ / 21) * H * 2], fill=255, width=max(1, int(w * far(d) / 84 * W * 2)))
        return gaussian_filter(np.asarray(c.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255, .5 + d / 60)[..., None]
    # a kerb with lamps, the same again further off; trees between them; two cars waiting
    lamps_ = [(a, 7.2, d) for d, xs in ((14, (-30, -8, 14, 36)), (34, (-52, -26, 1, 27, 54)), (62, (-70, -40, -12, 18, 48, 78)), (100, (-84, -50, -20, 12, 44, 80))) for a in xs]; trees = [(70, -58, 11, 5), (70, 33, 12, 9), (46, -37, 10, 3), (46, 15, 11, 7), (46, 45, 10, 12), (24, -19, 9.5, 21), (24, 24, 10, 14)]
    ys, xs = np.mgrid[0:H, 0:W]; items = sorted([(q[2], 0, q) for q in lamps_] + [(q[0], 1, q) for q in trees], key=lambda q: -q[0])
    for d, kind, q in items:
        if kind: im = im * (1 - bare(*q) * see(d) * .92) + bare(*q) * see(d) * .92 * (np.array([.20, .20, .20]) if day else np.array([.012, .012, .016])); continue
        a, h, _ = q; X_, Y_ = at(a, h, d); X2, Y2 = at(a, 0, d); w = .075 * far(d); post = (sm(w + .03, w - .02, np.abs(x - X_)) * (y < Y_) * (y > Y2))[..., None] * see(d); im = im * (1 - post) + post * (np.array([.26, .26, .27]) if day else np.array([.014, .015, .02])); R = np.hypot(x - X_, y - Y_)
        if day: continue
        c = np.array([1., .60, .27]) if (int(a) + d) % 5 else np.array([.80, .88, 1.]); k = see(d); im = im + (k * (2.4 * np.exp(-(R / (.13 + .0016 * d)) ** 2) + .42 * np.exp(-R / (.55 + .004 * d)) + .115 * np.exp(-R / (2.6 + .012 * d))))[..., None] * c
        cone = np.clip((Y_ - y) / max(Y_ - Y2, .1), 0, 1); im = im + (k * .055 * np.exp(-((x - X_) / (.25 + 2.6 * cone * far(d))) ** 2) * (y < Y_) * (y > Y2 - .6 * far(d)) * (1 - .5 * cone))[..., None] * c; pool = np.exp(-((x - X_) / (4.2 * far(d))) ** 2 - ((y - Y2) / (.30 * far(d))) ** 2); im = im + (k * .16 * pool)[..., None] * c + (k * .10 * np.exp(-((x - X_) / .22) ** 2) * np.exp(-np.clip(Y2 - y, 0, 9) / .7) * (y < Y2))[..., None] * c
    for a, d, s_ in ((-13.5, 11, 1), (-6.5, 11, 1), (20, 17, 1)):   # cars at the kerb: a low roof, its lamps
        k = see(d); f_ = far(d); u = (x - a * f_) / f_; v = (y - hz) / f_ + hz; body = np.maximum(sm(2.35, 2.2, np.abs(u)) * sm(.95, .85, v) * sm(.12, .25, v), sm(1.45 - .9 * np.clip(v - .9, 0, 1), 1.25 - .9 * np.clip(v - .9, 0, 1), np.abs(u + .15)) * sm(1.5, 1.42, v) * (v > .8))[..., None] * k; im = im * (1 - body) + body * (np.array([.30, .31, .33]) if day else np.array([.016, .017, .024]))
        for lx, c, w_ in ((2.2, np.array([1., .93, .78]), 1.3), (-2.25, np.array([1., .07, .03]), .8)): R = np.hypot(u - lx, v - .62); im = im + (k * w_ * (.25 if day else 1) * (1.6 * np.exp(-(R / .10) ** 2) + .16 * np.exp(-R / .5)))[..., None] * c
    return np.clip(im * (1 if day else .72), 0, None)


SCALE = 1.6
def main():
    t0 = time.time(); building(); LP = lamps(); furniture(); [tree(*q) for q in ((-12.6, -15.6, 3.6, 1), (12.6, -11.4, 3.3, 2), (-19, 6, 3.4, 3))]; fir(6.1, -27, 7.2)
    v, f, col, emi, uv = np.concatenate(V), np.concatenate(F), np.concatenate(COL), np.concatenate(EMI), np.concatenate(UV); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v); [np.add.at(n, f[:, k], fn) for k in range(3)]; n = unit(n); print(len(f), 'triangles', len(v), 'points', round(time.time() - t0), 's')
    fl = np.array([[X0, 0, Z1], [X1, 0, Z1], [X1, 0, Z0], [X0, 0, Z0]], float); R = Rays(np.concatenate([v, fl]), np.concatenate([f, np.array([[0, 1, 2], [0, 2, 3]]) + len(v)])); E, D = light(R, LP, v, n)
    # (a leaf is lit from both sides)
    leaf = col[:, 1] > col[:, 0] * 1.05; leaf &= col[:, 1] > col[:, 2] * 1.2; e2, d2 = light(R, LP, v[leaf], -n[leaf]); E[leaf] = .6 * E[leaf] + .5 * e2; D[leaf] = .6 * D[leaf] + .5 * d2
    q8 = lambda c: np.clip(np.round(np.sqrt(np.clip(c / SCALE, 0, 1)) * 255), 0, 255).astype(np.uint8); own = emi.max(1) > 0; ce, cd = col * E + emi, col * D + emi * .55; print('lit', round(time.time() - t0), 's')
    import meshoptimizer as mo
    import ctypes as ct; _u, _f, _z = ct.POINTER(ct.c_uint), ct.POINTER(ct.c_float), ct.c_size_t; mo.simplifier.lib.meshopt_simplifyWithAttributes.argtypes = [_u, _u, _z, _f, _z, _z, _f, _z, _f, _z, ct.POINTER(ct.c_ubyte), _z, ct.c_float, ct.c_uint, _f]; mo.simplifier.lib.meshopt_simplifyWithAttributes.restype = _z
    g = np.zeros(f.size, np.uint32); mo.optimize_vertex_cache(g, f.ravel().astype(np.uint32), f.size, len(v)); u, first = np.unique(g, return_index=True); order = u[np.argsort(first)]; no_ = np.zeros(len(v), np.uint32); no_[order] = np.arange(len(order)); g = no_[g]; lo, hi = v.min(0), v.max(0); q = n[:, :2] / np.abs(n).sum(1, keepdims=True); neg = n[:, 2] < 0; q = np.where(neg[:, None], (1 - np.abs(q[:, ::-1])) * np.where(q >= 0, 1, -1), q); text = uv[:, 0] >= 0; uv = np.where(uv < 0, 3 / 1024, uv)
    ats = np.concatenate([n, np.sqrt(np.clip(ce / SCALE, 0, 1)), np.sqrt(np.clip(cd / SCALE, 0, 1))], 1).astype(np.float32); SEE = np.array([[x, y, z] for x in (-.2, .45) for y in (1.3, 1.8) for z in (.12, 1.25)]); near = leaf[f].any(1) | (np.max([((c - v[f].mean(1)) * unit(fn)).sum(1) for c in SEE], axis=0) > -.02); sg = np.unique(f[text[f].all(1)]); board = (cKDTree(v[sg]).query(v[f].mean(1))[0] < .45) & near; own_ = f[board]; e = f[near & ~board]; d = np.zeros(e.size, np.uint32); few = d[:mo.simplify_with_attributes(d, e.ravel().astype(np.uint32), v.astype(np.float32), ats, np.array([.02] * 3 + [.03] * 6, np.float32), target_index_count=3 * max(3000, 7000 - len(own_)), target_error=.2, options=0)]; few = np.concatenate([few, own_.ravel().astype(np.uint32)]); print('signs', len(own_), end=' ');   # (a sign and its board stay as they are: they lie too close to be moved)
    print('seen', len(e), 'coarse', len(few) // 3); qp = np.round((v - lo) / (hi - lo) * 65535) / 65535 * (hi - lo)
    def whole(ix): t = qp[order][ix.reshape(-1, 3)]; a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1); l = np.max([np.linalg.norm(t[:, i] - t[:, j], axis=1) for i, j in ((0, 1), (1, 2), (2, 0))], axis=0); return ix.reshape(-1, 3)[a > .0006 * l].ravel()   # (one thinner than half a millimetre once packed covers nothing, and its depth is anybody's guess)
    g, few = whole(g), whole(no_[few]); fine = len(g); print('whole', fine // 3, len(few) // 3); g = np.concatenate([g, few])   # (after the fine one a coarse index over the same points, for when the head stands open before it)
    A = {'hall.index': g.astype(np.uint16) if len(order) < 65536 else g, 'hall.position': np.round((v - lo) / (hi - lo) * 65535).astype(np.uint16)[order], 'hall.aN': np.round(q * 32767).astype(np.int16)[order], 'hall.aCol': np.concatenate([q8(ce), np.full((len(v), 1), 150, np.uint8)], 1)[order], 'hall.aBake': np.concatenate([q8(cd), (own * 255).astype(np.uint8)[:, None]], 1)[order], 'hall.aUv': np.round(uv * 65535).astype(np.uint16)[order], 'lamps': LP.astype(np.float32)}
    W, H = 896, 640; z, x = np.mgrid[0:H, 0:W]; p = np.stack([X0 + (x + .5) / W * 84, np.zeros(x.shape), Z0 + (z + .5) / H * 60], -1).reshape(-1, 3); fe, fd = [], []
    for i in range(0, len(p), 60000): e, d = light(R, LP, p[i:i + 60000], np.tile([0, 1., 0], (len(p[i:i + 60000]), 1)), 32); fe.append(e); fd.append(d)
    pic = lambda a: gaussian_filter(np.concatenate(a).reshape(H, W, 3), (.8, .8, 0)); fe, fd = pic(fe), pic(fd) * .62; print('floor', round(time.time() - t0), 's; evening', fe.mean((0, 1)).round(3), 'day', fd.mean((0, 1)).round(3))
    def webp(a, q): b = io.BytesIO(); Image.fromarray((np.clip(np.sqrt(np.clip(a / SCALE, 0, 1)), 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6); return b.getvalue()
    # the lamps as the floor and the glass throw them back: the ceiling seen from below, nine metres up
    z, x = np.mgrid[0:300, 0:420]; x, z = X0 + (x + .5) / 5, Z0 + (z + .5) / 5; ce = np.zeros((300, 420, 3), np.float32)
    for lx, ly, lz, w in LP: d = np.hypot(x - lx, z - lz); ce += (w * (1.5 * np.exp(-(d / .34) ** 2) + .16 * np.exp(-(d / 1.3) ** 2) + .02 * np.exp(-(d / 4) ** 2)))[..., None] * np.array([1., .74, .44])
    half = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
    b = io.BytesIO(); SG.resize((768, 768), Image.LANCZOS).save(b, 'WEBP', quality=80, method=6); images = dict(floor0=webp(fe, 84), floor1=webp(fd, 84), out0=webp(half(outside(False)), 88), out1=webp(half(outside(True)), 88), ceil=webp(ce, 88), signs=b.getvalue())
    ty = {'uint8': 'u8', 'int8': 's8', 'uint16': 'u16', 'int16': 's16', 'uint32': 'u32', 'float32': 'f32'}; P, off = [], 0; Hd = dict(meshes={}, arrays={}, images={}, meta=dict(scale=SCALE, hall=dict(box=[lo.tolist(), (hi - lo).tolist()], tris=fine // 3, fine=fine)))
    def put(b): 
        nonlocal off
        o = off; pad = -len(b) % 4; P.append(b + b'\0' * pad); off += len(b) + pad; return o
    for k, a in A.items(): a = a.reshape(-1); Hd['arrays'][k] = [put(a.tobytes()), a.size, ty[a.dtype.name]]
    for k, b in images.items(): Hd['images'][k] = [put(b), len(b), 'image/webp']; print(k, len(b) // 1024, 'kB')
    j = json.dumps(Hd, separators=(',', ':')).encode(); z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + b'\0' * (-(8 + len(j)) % 4) + b''.join(P), 9, mtime=0); open(OUT + 'hallplace.bin', 'wb').write(z); print('hallplace', len(z) // 1024, 'kB zipped', round(time.time() - t0), 's')
    if os.environ.get('HALL_TMP'): [open(f'{os.environ["HALL_TMP"]}/{k}.webp', 'wb').write(b) for k, b in images.items()]


if __name__ == '__main__': main()
