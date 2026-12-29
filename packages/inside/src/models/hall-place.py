# The arrivals hall (set hall): its things as a mesh, the light in it worked out by rays, the pictures of hall-park.py packed. All our own work; the park behind the glass
# stands on Vienna's tree register ("Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0). Metres; the floor's middle between the figures is 0; x right, y up, z to you.
# Four lights are kept apart, so that the set can dim each like a lamp: S the sun's (what it does after its first landing, and the etched glass it lights), D the day's
# (sky and lawn through clear glass), C the lit ceiling, N the night's thin line along the floor and round the plinths.
#   HALL_TMP=<folder of hall-park.py> node tools/forms/python.mjs packages/inside/src/models/hall-place.py     writes packages/inside/data/hall.bin
import os, sys, json, gzip, struct, io, time
import numpy as np
from scipy.ndimage import gaussian_filter
from embreex import rtcore_scene as rs, mesh_construction as mc
HERE = os.path.dirname(os.path.abspath(__file__)); TMP = os.environ['HALL_TMP'] + '/'; t0 = time.time(); RAYS = int(os.environ.get('HALL_RAYS', 384))
say = lambda *a: print(*a, round(time.time() - t0), 's', flush=True); unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
X0, X1, Z0, Z1, TOP, ROOF = -16., 16., -14., 18., 6.9, 7.5
EL, AZ = np.radians(10.5), np.radians(-132.9); SUN = np.array([np.sin(AZ) * np.cos(EL), np.sin(EL), -np.cos(AZ) * np.cos(EL)])
# the big surfaces, cut into small squares: [name, how many across, how many down, corner, across, down, normal, colour, its place in the picture of light]
ATLAS = 256; F = [('floor', 160, 160, (X0, 0, Z0), (32, 0, 0), (0, 0, 32), (0, 1, 0), .60, (0, 0)), ('ceiling', 96, 96, (X0, TOP, Z0), (32, 0, 0), (0, 0, 32), (0, -1, 0), .84, (160, 0)), ('back', 128, 28, (X0, 0, Z1), (32, 0, 0), (0, TOP, 0), (0, 0, -1), .82, (0, 160)), ('right', 128, 28, (X1, 0, Z0), (0, 0, 32), (0, TOP, 0), (-1, 0, 0), .82, (128, 160)), ('left', 128, 28, (X0, 0, Z0), (0, 0, 32), (0, TOP, 0), (1, 0, 0), .45, (0, 190))]
BOARD = (3.51, 2.33, -6.5, 1.98, 2.46, .13)   # its middle, how wide, high, thick: it stands on two posts
OPEN, OVER, LOW = 10., 2.4, 6.27   # from this z on both side walls are clear glass, as the front and the back are; how far the roof reaches out all round; and how high up the glass it lets the low sun by
clear = lambda k: .5   # how much of each 4 m of the left wall's etched part is clear
FIG = ((-.55, 0.), (.55, 0.)); DOOR = (2.1, 2.7); POSTS = [(x, Z0 + .5) for x in range(-14, 15, 4)] + [(x, Z1 - .5) for x in range(-14, 15, 4)] + [(s * 15.5, z) for s in (-1, 1) for z in (10, 14)]

# ============================================================ building ==
class Make:
    def __init__(s): s.v, s.n, s.c, s.k, s.uv, s.f, s.parts, s.no = [], [], [], [], [], [], {}, 0
    def add(s, v, n, f, col, kind=0, uv=None):
        v = np.asarray(v, float).reshape(-1, 3); m = len(v); s.v.append(v); s.n.append(unit(np.broadcast_to(np.asarray(n, float), (m, 3)))); s.c.append(np.broadcast_to(np.asarray(col, float) * np.ones(3), (m, 3))); s.k.append(np.full(m, kind)); s.uv.append(np.zeros((m, 2)) if uv is None else np.asarray(uv, float)); s.f.append(np.asarray(f).reshape(-1, 3) + s.no); s.no += m
    def quad(s, a, b, c, d, col, nu=1, nv=1, **o):   # seen from the front a b c d run against the clock
        a, b, c, d = (np.array(p, float) for p in (a, b, c, d)); u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); u, v = u.reshape(-1, 1), v.reshape(-1, 1); P = (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v; i = (np.arange(nv)[:, None] * (nu + 1) + np.arange(nu)).ravel(); F = np.stack([i, i + 1, i + nu + 2, i, i + nu + 2, i + nu + 1], 1); s.add(P, np.cross(b - a, d - a), F, col, uv=np.concatenate([u, v], 1), **o)
    def box(s, lo, hi, col, skip='', nu=1, nv=1, **o):
        (x, y, z), (X, Y, Z) = lo, hi; Q = dict(front=((x, y, Z), (X, y, Z), (X, Y, Z), (x, Y, Z)), back=((X, y, z), (x, y, z), (x, Y, z), (X, Y, z)), left=((x, y, z), (x, y, Z), (x, Y, Z), (x, Y, z)), right=((X, y, Z), (X, y, z), (X, Y, z), (X, Y, Z)), top=((x, Y, Z), (X, Y, Z), (X, Y, z), (x, Y, z)), low=((x, y, z), (X, y, z), (X, y, Z), (x, y, Z)))
        for k, q in Q.items():
            if k not in skip.split(): s.quad(*q, col, nu, nv, **o)
    def lathe(s, at, prof, sides, col, **o):   # prof: [radius, height, slope of its normal (out, up)] going up
        a = np.arange(sides + 1) / sides * 2 * np.pi; ca, sa = np.cos(a), np.sin(a); prof = [(p if len(p) > 2 else (*p, None)) for p in prof]
        for (r0, y0, *q0), (r1, y1, *q1) in zip(prof[:-1], prof[1:]):
            if r0 == r1 and y0 == y1: continue
            t = unit(np.array([y1 - y0, r0 - r1])); n0 = unit(np.array(q0[0])) if q0[0] is not None else t; n1 = unit(np.array(q1[0])) if q1[0] is not None else t
            P = np.concatenate([np.stack([at[0] + r * ca, np.full_like(a, at[1] + y), at[2] - r * sa], 1) for r, y in ((r0, y0), (r1, y1))]); N = np.concatenate([np.stack([n[0] * ca, np.full_like(a, n[1]), -n[0] * sa], 1) for n in (n0, n1)]); i = np.arange(sides); j = i + sides + 1; s.add(P, N, np.concatenate([np.stack([i, i + 1, j + 1], 1), np.stack([i, j + 1, j], 1)]), col, **o)
    def grid(s, P, col, flip=False, **o):   # a bent sheet [rows, columns, 3], its normals from its own shape
        P = np.asarray(P, float); du, dv = np.gradient(P, axis=1), np.gradient(P, axis=0); n = np.cross(du, dv); n = -n if flip else n; h, w = P.shape[:2]; i = (np.arange(h - 1)[:, None] * w + np.arange(w - 1)).ravel(); F = np.stack([i, i + 1, i + w + 1, i, i + w + 1, i + w], 1); s.add(P.reshape(-1, 3), n.reshape(-1, 3), F[:, ::-1] if flip else F, col, **o)
    def tube(s, P, r, sides, col, **o):
        P = np.asarray(P, float); T = unit(np.gradient(P, axis=0)); e = unit(np.cross(T, np.array([.01, .02, 1.]) if abs(T[0][2]) < .9 else np.array([1., 0, 0]))); f = np.cross(T, e); a = np.arange(sides + 1) / sides * 2 * np.pi; s.grid(P[:, None] + r * (np.cos(a)[None, :, None] * e[:, None] + np.sin(a)[None, :, None] * f[:, None]), col, flip=True, **o)
    def part(s, name): s.parts[name] = sum(len(f) for f in s.f)
    def done(s): s.v, s.n, s.c, s.k, s.uv, s.f = (np.concatenate(a) for a in (s.v, s.n, s.c, s.k, s.uv, s.f)); return s
WHITE, SHELL, ALU, DARK, COAL = .82, .78, .62, .05, .030
def columns(M, sides):
    for x, z in POSTS: n = sides if z < 0 else sides * 2 // 3; M.lathe((x, 0, z), [(.074, .0), (.074, .018)], n, DARK); M.lathe((x, 0, z), [(.074, .018), (.08, .018)], n, WHITE); M.lathe((x, 0, z), [(.08, .018, (1, 0))] + [(.08, y, (1, 0)) for y in (.6, 2.2, 4.4, 6.3, TOP - .03)], n, WHITE); M.lathe((x, 0, z), [(.072, TOP - .03), (.072, TOP)], n, DARK)
def bars(M):   # the glass walls' slim bars, every 2 m, 5 cm wide and 13 deep, on the inside; a track along the floor, a rail under the ceiling
    o = dict(kind=0); d, b = .13, .025
    for x in range(-15, 16, 2):
        M.box((x - b, .05, Z0 + .01), (x + b, TOP - .05, Z0 + d), WHITE, 'back top low', nv=5, **o)
        if abs(x) > 2: M.box((x - b, .05, Z1 - d), (x + b, TOP - .05, Z1 - .01), WHITE, 'front top low', nv=5, **o)
        else: M.box((x - b, DOOR[1] + .16, Z1 - d), (x + b, TOP - .05, Z1 - .01), WHITE, 'front top low', nv=3, **o)
    for z in (11, 13, 15, 17): M.box((X0 + .01, .05, z - b), (X0 + d, TOP - .05, z + b), WHITE, 'left top low', nv=5, **o); M.box((X1 - d, .05, z - b), (X1 - .01, TOP - .05, z + b), WHITE, 'right top low', nv=5, **o)
    for y, Y, sk in ((0, .05, 'low'), (TOP - .05, TOP, 'top')):
        M.box((X0, y, Z0 + .01), (X1, Y, Z0 + d), ALU, 'back left right ' + sk, nu=8, **o); M.box((X0, y, OPEN), (X0 + d, Y, Z1), ALU, 'left front ' + sk, nu=2, **o); M.box((X1 - d, y, OPEN), (X1, Y, Z1), ALU, 'right front ' + sk, nu=2, **o)
        for a, c in (((X0, -DOOR[0] - .12), (DOOR[0] + .12, X1)) if y == 0 else ((X0, X1),)): M.box((a, y, Z1 - d), (c, Y, Z1 - .01), ALU, 'front left right ' + sk, nu=5, **o)
def seat(M, x, z, q):   # one moulded shell: along its middle line from the front edge over the seat up the back; its rim drawn up and rounded; a second skin 12 mm below
    n, m = (17, 11) if q else (9, 6); L = np.array([(.235, .405), (.225, .428), (.18, .438), (.09, .428), (.0, .415), (-.09, .413), (-.155, .435), (-.195, .49), (-.222, .57), (-.245, .66), (-.265, .75), (-.278, .82), (-.283, .845)]); t = np.linspace(0, 1, n); c = np.stack([np.interp(t, np.linspace(0, 1, 13), L[:, i]) for i in (0, 1)], 1); u = np.linspace(-1, 1, m)
    wide = np.interp(t, [0, .06, .2, .5, .75, .92, 1], [.15, .213, .235, .243, .228, .190, .085]); tan = unit(np.gradient(c, axis=0)); nor = np.stack([tan[:, 1], -tan[:, 0]], 1) * -1; nor = np.where((nor @ np.array([.5, 1.]))[:, None] < 0, -nor, nor); rise = (.030 + .030 * np.sin(np.pi * np.clip(t, 0, 1)))[:, None] * np.abs(u)[None] ** 2.6; P = np.zeros((n, m, 3)); P[..., 0] = x + wide[:, None] * u * (1 - .06 * u * u); P[..., 2] = z + c[:, 0:1] + nor[:, 0:1] * rise; P[..., 1] = c[:, 1:2] + nor[:, 1:2] * rise
    N3 = np.zeros((n, m, 3)); N3[..., 2] = nor[:, 0:1]; N3[..., 1] = nor[:, 1:2]; Q = P - N3 * .014; M.grid(P, SHELL, flip=True); M.grid(Q, SHELL * .96)
    rim = np.concatenate([np.arange(n) * m, (n - 1) * m + np.arange(1, m), (np.arange(n - 2, -1, -1)) * m + m - 1, np.arange(m - 2, -1, -1)]); a, b = P.reshape(-1, 3)[rim], Q.reshape(-1, 3)[rim]; M.grid(np.stack([b, a]), SHELL * 1.02, flip=True)
def seats(M, q):
    xs = [-6.1 + .56 * i for i in range(5)]; z = -8.9; [seat(M, x, z, q) for x in xs]; M.box((-6.38, .335, z - .03), (-3.58, .375, z + .03), ALU, 'left right' if not q else '')
    for x in (-5.82, -4.14): M.tube([(x, .34, z), (x, .2, z), (x, .03, z)], .022, 10 if q else 5, ALU); M.box((x - .03, .0, z - .27), (x + .03, .022, z + .27), ALU, 'low')
    if q:
        for x in xs: M.box((x - .045, .372, z - .05), (x + .045, .398, z + .035), ALU, 'top low')
def suitcase(M, x, z, yaw, q):
    w, h, d, r = .43, .60, .235, .045; k = 5 if q else 3; c, s = np.cos(yaw), np.sin(yaw); a = np.concatenate([np.linspace(0, np.pi / 2, k) + i * np.pi / 2 for i in range(4)]); cx, cz = np.where(np.cos(a + 1e-3) > 0, 1, -1), np.where(np.sin(a + 1e-3) > 0, 1, -1); cx = np.repeat([1, -1, -1, 1], k); cz = np.repeat([1, 1, -1, -1], k)
    def ring(y, g, groove=0): px, pz = cx * (w / 2 - r) + (r - g) * np.cos(a), cz * (d / 2 - r) + (r - g) * np.sin(a); px, pz = np.append(px, px[0]), np.append(pz, pz[0]); return np.stack([x + px * c + pz * s, np.full_like(px, y), z + pz * c - px * s], 1)
    e = np.linspace(0, np.pi / 2, 4 if q else 2); ys = [(.075 + r * (1 - np.sin(t)), r * (1 - np.cos(t))) for t in e[::-1]][::-1]; ys = [(.075 + r - r * np.cos(t), r - r * np.sin(t)) for t in e] + [(.075 + h - r + r * np.sin(t), r - r * np.cos(t)) for t in e]; R = np.stack([ring(y, g) for y, g in ys]); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(ring(.3, 0), axis=0), axis=1))]); M.grid(R, .55, flip=True, kind=4, uv=np.stack(np.broadcast_arrays((l / 1.4)[None], ((R[..., 1] - .075) / h)), -1).reshape(-1, 2))
    for y, g, up in ((.075, r, 0), (.075 + h, r, 1)): R = ring(y, g)[:-1]; m = len(R); M.add(np.concatenate([R, R.mean(0)[None]]), (0, 1 if up else -1, 0), [((i, (i + 1) % m, m) if up == 0 else ((i + 1) % m, i, m)) for i in range(m)], .55)
    at = lambda px, y, pz: (x + px * c + pz * s, y, z + pz * c - px * s)
    if 1:
        for px in (-.17, .17):
            for pz in (-.075, .075): M.tube([at(px, .078, pz), at(px, .045, pz)], .012, 6 if q else 3, DARK); w0 = np.array(at(px, .024, pz)); M.tube([w0 - np.array([.012 * c, 0, -.012 * s]), w0 + np.array([.012 * c, 0, -.012 * s])], .024, 10 if q else 6, DARK)
        for px in (-.10, .10): M.tube([at(px, .67, -.075), at(px, 1.0, -.075)], .0075, 6, ALU)
        M.tube([at(-.115, 1.0, -.075), at(-.05, 1.012, -.075), at(.05, 1.012, -.075), at(.115, 1.0, -.075)], .014, 8, DARK)
def board(M, q):
    x, y, z, w, h, d = BOARD; lo, hi = (x - w / 2, y - h / 2, z - d / 2), (x + w / 2, y + h / 2, z + d / 2); M.box(lo, hi, COAL, 'front', nu=2, nv=2, kind=3); M.quad((lo[0], lo[1], hi[2]), (hi[0], lo[1], hi[2]), (hi[0], hi[1], hi[2]), (lo[0], hi[1], hi[2]), 1, 4, 4, kind=1)
    for s in (-1, 1):   # (a post of drawn aluminium at each side, from the floor to a hand over the case, on a foot plate)
        a, b = sorted((x + s * (w / 2 + .004), x + s * (w / 2 + .052))); M.box((a, .012, z - .06), (b, hi[1] + .06, z + .06), ALU, 'low', nv=5 if q else 2, kind=3); a, b = sorted((x + s * (w / 2 - .05), x + s * (w / 2 + .11))); M.box((a, 0, z - .26), (b, .012, z + .26), ALU, 'low', kind=3)
    M.box((lo[0] - .002, hi[1], lo[2] - .004), (hi[0] + .002, hi[1] + .022, hi[2] + .012), ALU, '', kind=3); M.box((lo[0] - .002, lo[1] - .022, lo[2] - .004), (hi[0] + .002, lo[1], hi[2] + .012), ALU, '', kind=3)
def door(M):   # the way in: two leaves of clear glass in a deep white frame that stands through the glass wall, a mat before them
    z, Z = Z1 - .34, Z1 + .62; w, h = DOOR; f = .10
    for t in (-1, 1): a, b = sorted((t * w, t * (w + f))); M.box((a, 0, z), (b, h, Z), WHITE, 'low top', nu=1, nv=4)
    M.box((-w - f, h, z), (w + f, h + f, Z), WHITE, '', nu=4)
    for t in (-1, 1):   # (a leaf: its stiles and rails)
        for q in (.0, w - .05): a, b = sorted((t * (q + .012), t * (q + .05))); M.box((a, .012, Z1 + .02), (b, h, Z1 + .06), ALU, 'low top', nv=3)
        a, b = sorted((t * .05, t * (w - .05))); M.box((a, .012, Z1 + .02), (b, .09, Z1 + .06), ALU, 'low left right'); M.box((a, h - .07, Z1 + .02), (b, h, Z1 + .06), ALU, 'top left right')
    M.box((-1.9, .0, Z1 - 2.5), (1.9, .006, Z1 - .42), .055, 'low', nu=3, nv=2)
def reveals(M):   # the left wall: etched panes between slim white fins that stand 9 cm into the hall; the clear slots lie 24 cm further out
    for k in range(6):
        for z in ((Z0 + 4 * k,) if k else ()) + (Z0 + 4 * k + clear(k),) + ((OPEN,) if k == 5 else ()): M.box((X0 - .26, 0, z - .025), (X0 + .09, TOP, z + .025), WHITE, 'left top low', nv=6)
        M.box((X0 - .02, 0, Z0 + 4 * k + clear(k) + .025), (X0 + .035, .035, Z0 + 4 * k + 3.975), ALU, 'left low back front'); M.box((X0 - .02, TOP - .05, Z0 + 4 * k + clear(k) + .025), (X0 + .035, TOP, Z0 + 4 * k + 3.975), ALU, 'left top back front')
        z, x, y = Z0 + 4 * k, X0, X0 - .24; M.quad((x, 0, z), (y, 0, z), (y, TOP, z), (x, TOP, z), WHITE, 1, 6) if k else None; M.quad((y, 0, z + clear(k)), (x, 0, z + clear(k)), (x, TOP, z + clear(k)), (y, TOP, z + clear(k)), WHITE, 1, 6)
# the wall shows the picture of light (kind 5; uv is the place in it), joints and gaps are drawn by the set
UVS = {}
def lit(M, name, a, b, c, d, kind):
    n, w, h, o, A1, B1, nn, alb, (x, y) = next(f for f in F if f[0] == name); uv = []
    for p in (a, b, c, d): q = np.array(p, float) - o; u, v = q @ np.array(A1) / 32 ** 2, q @ np.array(B1) / np.dot(B1, B1); uv.append(((x + .5 + np.clip(u, 0, 1) * (w - 1)) / ATLAS, (y + .5 + np.clip(v, 0, 1) * (h - 1)) / ATLAS))
    M.add([a, b, c, d], nn, [(0, 1, 2), (0, 2, 3)], alb, kind, uv)
def walls(M):
    lit(M, 'right', (X1, 0, Z0), (X1, 0, OPEN), (X1, TOP, OPEN), (X1, TOP, Z0), 5); M.quad((X1, 0, OPEN), (X1 + .3, 0, OPEN), (X1 + .3, TOP, OPEN), (X1, TOP, OPEN), WHITE, 1, 5)   # (white panels as far as the clear glass begins; there one sees how thick it is)
def things(q): M = Make(); columns(M, 24 if q else 12); bars(M); reveals(M); door(M); board(M, q); a = M.no; seats(M, q); suitcase(M, -3.12, -8.62, .5, q); M.small = (a, M.no); M.inner = M.no; walls(M); return M.done()   # (ceiling, floor, roof, paving: sets/hall.js)
A = things(1); say('things', len(A.f), 'triangles')

# ============================================================ the light ==
P2 = np.load(TMP + 'sunny.npz'); WALLT, ROOFT = P2['wall'].astype(float), P2['roof'].astype(float)
def look(T, u, v): h, w = T.shape; x, y = np.clip(u * w - .5, 0, w - 1.001), np.clip(v * h - .5, 0, h - 1.001); i, j = x.astype(int), y.astype(int); a, b = x - i, y - j; return (T[j, i] * (1 - a) + T[j, i + 1] * a) * (1 - b) + (T[j + 1, i] * (1 - a) + T[j + 1, i + 1] * a) * b
slot = lambda z: (z > OPEN) | (((z - Z0) % 4) < clear(0))
def sunlit(p):   # the sun's own light at a point in the hall: through the slots, or the roof light
    t = (X0 - p[:, 0]) / SUN[0]; q = p + SUN * t[:, None]; a = (t > 0) & (q[:, 1] < LOW) & (q[:, 1] > 0) & (q[:, 2] < Z1) & slot(q[:, 2]); s = np.where(a, look(WALLT, (q[:, 2] - Z0) / 32, 1 - q[:, 1] / 7), 0) * .9; t = (Z1 - p[:, 2]) / SUN[2]; q = p + SUN * t[:, None]; s = s + .72 * ((t > 0) & (q[:, 1] < LOW) & (q[:, 1] > 0) & (np.abs(q[:, 0]) < X1)); t = (7.2 - p[:, 1]) / SUN[1]; q = p + SUN * t[:, None]; b = (np.abs(q[:, 0]) < 4) & (np.abs(q[:, 2] - 10) < 4); return s + np.where(b, look(ROOFT, (q[:, 0] + 4) / 8, (q[:, 2] - 6) / 8), 0)
TP, TN, TA, FROM = [], [], [], {}
for n, w, h, o, a, b, nn, alb, at in F: u, v = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h); FROM[n] = sum(len(p) for p in TP); TP.append(np.array(o) + u.reshape(-1, 1) * np.array(a) + v.reshape(-1, 1) * np.array(b)); TN.append(np.broadcast_to(np.array(nn, float), (w * h, 3))); TA.append(np.full(w * h, alb))
TP, TN, TA = np.concatenate(TP).astype(float), np.concatenate(TN), np.concatenate(TA); NT = len(TP); FROM['front'] = FROM['roof'] = -1
skin = lambda x, z: .34 + .66 * np.exp(-(x / 8.5) ** 2 - ((z - 1.5) / 8.) ** 2)   # (the lit ceiling is turned down towards its edges: over the plinths it is the brightest)
panel = lambda x, z: (np.abs(x) < 12) & (z > -10) & (z < 14) & ~((np.abs(x) < 4) & (z > 6))
scene = rs.EmbreeScene(); keep = A.f[A.k[A.f[:, 0]] < 5]; small = (keep[:, 0] >= A.small[0]) & (keep[:, 0] < A.small[1]); mesh = mc.TriangleMesh(scene, A.v[keep].astype(np.float32)); big = rs.EmbreeScene(); mesh2 = mc.TriangleMesh(big, A.v[keep[~small]].astype(np.float32)); little = rs.EmbreeScene(); mesh3 = mc.TriangleMesh(little, A.v[keep[small]].astype(np.float32))   # (walls, ceiling and what is outside are no things: the rays know them)
def cast(p, n, m, seed, scene=scene):   # m rays from every point: where they land (a square's number, or -1), and what they bring at once of S D C N
    r = np.random.default_rng(seed); K = len(p); u1 = (np.arange(m)[None] + r.random((K, m))) / m; u2 = (np.arange(m)[None] * .6180340 + r.random((K, 1)) + r.random((K, m)) / np.sqrt(m)) % 1; e = unit(np.cross(n, np.where(np.abs(n[:, 1:2]) < .9, np.array([0, 1., 0]), np.array([1., 0, 0])))); f = np.cross(n, e); s, c = np.sqrt(u1), np.sqrt(1 - u1); g = 2 * np.pi * u2
    d = (s * np.cos(g))[..., None] * e[:, None] + (s * np.sin(g))[..., None] * f[:, None] + c[..., None] * n[:, None]; d = d.reshape(-1, 3); o = np.repeat(p + n * .012, m, 0); hit = scene.run(o.astype(np.float32), d.astype(np.float32), query='DISTANCE').astype(float); hit = np.where(hit > 1e8, 1e9, hit)
    with np.errstate(divide='ignore', invalid='ignore'):
        T = np.stack([np.where(d[:, 1] < 0, -o[:, 1] / d[:, 1], 1e9), np.where(d[:, 1] > 0, (TOP - o[:, 1]) / d[:, 1], 1e9), np.where(d[:, 2] > 0, (Z1 - o[:, 2]) / d[:, 2], 1e9), np.where(d[:, 0] > 0, (X1 - o[:, 0]) / d[:, 0], 1e9), np.where(d[:, 0] < 0, (X0 - o[:, 0]) / d[:, 0], 1e9), np.where(d[:, 2] < 0, (Z0 - o[:, 2]) / d[:, 2], 1e9)], 1)
    T = np.where(T < 0, 1e9, T); w = T.argmin(1); t = T[np.arange(len(d)), w]; obj = hit < t - 1e-3; t = np.where(obj, hit, t); q = o + d * t[:, None]; to = np.full(len(d), -1); E = np.zeros((len(d), 4), np.float32); al = np.ones(len(d), np.float32)
    for i, (nm, W, H, og, a, b, nn, alb, at) in enumerate(F): k = np.flatnonzero((w == i) & ~obj); ax, bx = int(np.argmax(np.abs(a))), int(np.argmax(np.abs(b))); iu = np.clip((q[k, ax] - og[ax]) / a[ax] * W, 0, W - 1).astype(int); iv = np.clip((q[k, bx] - og[bx]) / b[bx] * H, 0, H - 1).astype(int); to[k] = FROM[nm] + iv * W + iu
    k = np.flatnonzero(obj); hi = np.where(q[k, 1] > .5, .85, 1); to[k] = FROM['floor'] + np.clip(((q[k, 2] - 2) * hi + 2 - Z0) * 5, 0, 159).astype(int) * 160 + np.clip((q[k, 0] * hi - X0) * 5, 0, 159).astype(int); al[k] = 1.0   # (a thing gives back what the floor by it does; one up on a wall what the floor further in does, or the night's line would shine from it)
    out = lambda d: np.where(d[:, 1] > .24, .52 - .16 * sm(.3, .9, d[:, 1]), np.where(d[:, 1] > 0, .30 + .22 * sm(.05, .24, d[:, 1]), .20))
    k = np.flatnonzero((w == 5) & ~obj); y = q[k, 1] + d[k, 1] / np.maximum(-d[k, 2], 1e-6) * 2.4; E[k, 1] = np.where(y > TOP, .26, out(d[k])); to[k] = -1
    k = np.flatnonzero(((w == 2) | (w == 3) & (q[:, 2] > OPEN)) & ~obj); E[k, 1] = np.where(q[k, 1] + d[k, 1] / np.maximum(np.where(w[k] == 2, d[k, 2], d[k, 0]), 1e-6) * OVER > TOP, .26, out(d[k])); to[k] = -1
    k = np.flatnonzero((w == 4) & ~obj); cl = slot(q[k, 2]); E[k[cl], 1] = out(d[k[cl]]); to[k[cl]] = -1; g = k[~cl]; E[g, 0] = .20 + .95 * look(WALLT, (q[g, 2] - Z0) / 32, 1 - q[g, 1] / 7); E[g, 1] = .22
    k = np.flatnonzero((w == 1) & ~obj); x, z = q[k, 0], q[k, 2]; L = panel(x, z); E[k[L], 2] = skin(x[L], z[L]); R = (np.abs(x) < 4) & (z > 6) & (z < 14); E[k[R], 1] = .42; to[k[R]] = -1
    k = np.flatnonzero((w >= 2) & (w <= 4) & ~obj & (q[:, 1] < .04)); E[k, 3] = 0
    return to.reshape(K, m), E.reshape(K, m, 4), al.reshape(K, m)
def nightline(p, n):   # the thin line of light under the walls, and under the plinths' rims, on floor and walls
    e = np.zeros(len(p))
    for d, nn in ((p[:, 0] - X0, (1, 0, 0)), (X1 - p[:, 0], (-1, 0, 0)), (Z1 - p[:, 2], (0, 0, -1)), (p[:, 2] - Z0, (0, 0, 1))): h = p[:, 1]; r = np.sqrt((d + .05) ** 2 + (h + .03) ** 2); e += np.where(n[:, 1] > .5, .20 * (d + .02) / r ** 2 * np.exp(-d / 6), np.where(np.abs(n @ np.array(nn, float)) > .5, np.where(d < .3, .10 / (h + .10) * np.exp(-h / 2.2), 0), .06 * h / r ** 2))
    for x, z in FIG: d = np.maximum(np.hypot(p[:, 0] - x, p[:, 2] - z) - .45, .0); e += np.where((n[:, 1] > .5) & (p[:, 1] < .05), .10 / (d + .16) ** 1.3 * np.exp(-d / 1.2), 0)
    return np.minimum(e, 1.6)
to, E0, al = [], [], []; m = RAYS
for b in range(0, NT, 6000): t, e, a = cast(TP[b:b + 6000], TN[b:b + 6000], m, b, big); to.append(t.astype(np.int32)); E0.append(e.mean(1)); 
to = np.concatenate(to); E0 = np.concatenate(E0).astype(float); say('rays', to.size)
wash = lambda p, n: np.where((np.abs(n[:, 1]) < .5) & (n[:, 0] < -.5) & (p[:, 0] > X1 - .1), .34 * np.exp(-(TOP - p[:, 1]) / 1.9) + .03, 0)
E0[:, 2] += wash(TP, TN); E0[:, 3] += nightline(TP, TN); direct = sunlit(TP) * np.clip(TN @ SUN, 0, 1) * 2.3
E = E0.copy()
for it in range(5):
    B = E * TA[:, None]; B[:, 0] += TA * direct; B = np.concatenate([B, np.zeros((1, 4))]); G = np.stack([B[to, c].mean(1) for c in range(4)], 1); new = E0 + G; say('bounce', it, np.abs(new - E).max(0).round(3)); E = new
def gather(p, n, m=512, seed=9):
    out = []
    for b in range(0, len(p), 3000): t, e, a = cast(p[b:b + 3000], n[b:b + 3000], m, seed + b); out.append(e.mean(1) + np.stack([B[t, c].mean(1) for c in range(4)], 1))
    r = np.concatenate(out).astype(float); r[:, 3] += nightline(p, n) * .8; return r
LM = np.zeros((ATLAS, ATLAS, 4))
for n, w, h, o, a, b, nn, alb, (x, y) in F: e = E[FROM[n]:FROM[n] + w * h].reshape(h, w, 4); LM[y:y + h, x:x + w] = np.stack([gaussian_filter(e[..., c], (1.6 if n in ('floor', 'ceiling') else 1.1) if c < 3 else .5, mode='nearest') for c in range(4)], -1); say(n, 'mean light S D C N', e.mean((0, 1)).round(3), 'max', e.max((0, 1)).round(2))
def lamps(A): I = A.inner; o = np.zeros((len(A.v), 4)); p = A.v[:I].copy(); p[:, 1] += np.where((p[:, 1] < .04) & (np.abs(A.n[:I, 1]) < .5), .04, 0); o[:I] = gather(p, A.n[:I]); return o
OB = lamps(A); say('things lit', OB.mean(0).round(3)); D6 = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], float); PROBE = [[gather(np.repeat(np.array([[x, y, 0.]]), 6, 0) + D6 * .5, D6, 2048).round(3).tolist() for y in (.2, 1., 1.6)] for x in (-.55, .55)]; say('probe', PROBE[0][1])


# ============================================================ packing ==
from PIL import Image
SCALE = 1.5; PATCH = (-7., .2, -12.8, -8.)   # the floor by the seats and the case, finely: how much of the sun they let by, and how much of the rest
def patch():
    x0, x1, z0, z1 = PATCH; w, h = 288, 178; r = np.random.default_rng(3); u, v = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h); p = np.stack([x0 + (x1 - x0) * u, 0 * u + .003, z0 + (z1 - z0) * v], -1).reshape(-1, 3); s = np.zeros(len(p)); n = 48
    for i in range(n): d = unit(SUN + r.normal(size=(len(p), 3)) * .0045); s += little.run((p + r.normal(size=(len(p), 3)) * [.008, 0, .008]).astype(np.float32), d.astype(np.float32), query='OCCLUDED') < 0
    m = 200; o = np.zeros(len(p))
    for i in range(m): a, q = r.random(len(p)) * 6.283, r.random(len(p)); d = np.stack([np.sqrt(q) * np.cos(a), np.sqrt(1 - q), np.sqrt(q) * np.sin(a)], 1); o += little.run(p.astype(np.float32), d.astype(np.float32), query='OCCLUDED') < 0
    return (s / n).reshape(h, w), gaussian_filter((o / m).reshape(h, w), .8)
enc = lambda c, s=SCALE: np.clip(np.sqrt(np.clip(c, 0, None) / s) * 255 + .5, 0, 255).astype(np.uint8); arrays, images, blobs, meta, off = {}, {}, [], {}, 0
def blob(b):
    global off
    o = off; blobs.append(b); off += len(b); pad = -off % 4; blobs.append(b'\0' * pad); off += pad; return o
TY = {np.dtype('u1'): 'u8', np.dtype('i1'): 's8', np.dtype('u2'): 'u16', np.dtype('i2'): 's16', np.dtype('u4'): 'u32', np.dtype('f4'): 'f32'}
def put(name, a): a = np.ascontiguousarray(a); arrays[name] = [blob(a.tobytes()), a.size, TY[a.dtype]]
def octa(n): n = np.nan_to_num(n); n = np.where(np.abs(n).sum(1, keepdims=True) < .1, [0, 1, 0], n); n = n / np.abs(n).sum(1, keepdims=True); f = (1 - np.abs(n[:, [1, 0]])) * np.where(n[:, :2] >= 0, 1, -1); return np.round(np.where(n[:, 2:3] < 0, f, n[:, :2]) * 32767).astype(np.int16)
def geo(name, M, bake):
    b = M; lo, size = b.v.min(0), np.maximum(b.v.max(0) - b.v.min(0), 1e-6); size[:] = size.max(); put(name + '.position', np.round((M.v - lo) / size * 65535).astype(np.uint16)); put(name + '.aN', octa(M.n)); put(name + '.aCol', np.concatenate([enc(M.c, 1.), (M.k * 20).astype(np.uint8)[:, None]], 1)); put(name + '.aBake', enc(bake)); put(name + '.aUv', np.round(np.clip(M.uv, 0, 1) * 65535).astype(np.uint16)); put(name + '.index', M.f.astype(np.uint16).ravel()); meta[name] = dict(box=[lo.tolist(), size.tolist()], tris=len(M.f))
geo('hall', A, OB)
q = enc(LM).astype(np.int16); d = q.copy(); d[1:] = q[1:] - q[:-1]; d2 = d.copy(); d2[:, 1:] = d[:, 1:] - d[:, :-1]; put('light', (d2 & 255).astype(np.uint8).transpose(2, 0, 1)); meta['light'] = dict(size=ATLAS, scale=SCALE)
def picture(name, c, a, q, aq=80):
    rgba = np.concatenate([enc(c), (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)[..., None]], -1) if a is not None else enc(c); b = io.BytesIO(); Image.fromarray(rgba).save(b, 'WEBP', quality=q, method=6, alpha_quality=aq, exact=True); images[name] = [blob(b.getvalue()), len(b.getvalue()), 'image/webp']; say(name, rgba.shape, len(b.getvalue()) // 1024, 'KB')
N = {n: np.load(TMP + n + '.npz') for n in ('far', 'ground', 'wood', 'ferris')}; W = 3072; HO = 1504; C, Al = np.zeros((HO, W, 3)), np.ones((HO, W)); y = 0; bands = {}
def fit(im, h):   # to so many rows, by areas
    H = im.shape[0]; e = np.linspace(0, H, h + 1); cum = np.concatenate([np.zeros((1,) + im.shape[1:]), np.cumsum(im, 0)]); i = np.minimum(e.astype(int), H - 1); f = (e - i).reshape(-1, *[1] * (im.ndim - 1)); at = cum[i] * (1 - f) + cum[i + 1] * f; return np.diff(at, axis=0) / (H / h)
for n, hf, hb in (('far', 426, 242), ('wood', 382, 216), ('ground', 130, 84)):   # each in two strips: the front, and the rest of the way round, coarser (hall-park.py, warp)
    for k, h in (('F', hf), ('B', hb)): d = N[n]; s_ = slice(0, W) if k == 'F' else slice(W, 2 * W); C[y:y + h] = fit(d['c'][:, s_], h); Al[y:y + h] = fit(d['a'][:, s_], h) if 'a' in d.files else 1; bands[n + k] = [y / HO, h / HO]; y += h + 4
picture('out', C / 2.5, Al, 80, 78); meta['out'] = bands
B = np.load(TMP + 'birch.npz'); BT, BW = np.zeros((384, 1024, 3)), np.zeros((384, 1024)); BT[:256], BW[:256] = B['pic'] ** 2 * SCALE, B['al']; BT[256:] = .25 * SCALE   # (sprays of leaves; under them the three trees' shade, foot to tip along)
for i in range(3): BW[256:, i * 260:i * 260 + 256] = B['sh'][i]
for i in range(2): BT[256:, 780 + 122 * i:900 + 122 * i], BW[256:, 780 + 122 * i:900 + 122 * i] = B['tufts'][:, i * 120:i * 120 + 120, :3] ** 2 * SCALE, B['tufts'][:, i * 120:i * 120 + 120, 3]
picture('birch', BT, BW, 82, 84); ru = B['ru'].copy(); ru[:, 1] = (257 + 126 * ru[:, 1]) / 255; nt, nl = len(B['f']), len(B['v']); B = dict(v=np.concatenate([B['v'], B['rv']]), n=np.concatenate([B['n'], B['rn']]), c=np.concatenate([B['c'], B['rc']]), k=np.concatenate([B['k'], np.full(len(ru), 1.)]), w=np.concatenate([B['w'], np.full(len(ru), 1.08)]), uv=np.concatenate([B['uv'], ru]), f=np.concatenate([B['f'], B['rf'] + nl]), sb=B['sb']); lo, size = B['v'].min(0), np.ptp(B['v'], axis=0).max(); put('birch.position', np.round((B['v'] - lo) / size * 65535).astype(np.uint16)); put('birch.aN', octa(B['n'])); put('birch.aCol', np.concatenate([enc(B['c'], 4.), (B['k'] * 128 + B['w'] * 100).astype(np.uint8)[:, None]], 1)); uv_ = B['uv'].copy(); w_ = B['k'] < .5; uv_[w_, 1] = np.clip(uv_[w_, 1], 0, 1); uv_[~w_, 1] *= 255 / 384; put('birch.aUv', np.round(np.clip(uv_, 0, 1) * 65535).astype(np.uint16)); put('birch.index', B['f'].astype(np.uint16).ravel()); meta['birch'] = dict(box=[lo.tolist(), [float(size)] * 3], tris=len(B['f']), trees=nt); meta['stems'] = [[t[0], t[1], float(b[0]), float(b[1]), i * 260 / 1024, 256 / 384, 256 / 1024, 128 / 384] for i, (t, b) in enumerate(zip(((12.4, -26.5), (16.6, -30.0), (-17.6, -29.0)), B['sb']))]; say('birches', len(B['f']))
C, Al = np.zeros((896, 1792, 3)), np.zeros((896, 1792)); K = N['ferris']; spots = {}
def lay(n, c, a, x, y): h, w = a.shape; C[y:y + h, x:x + w] = c; Al[y:y + h, x:x + w] = a; spots[n] = [x / 1792, y / 896, w / 1792, h / 896]
for n, x, y in (('ring', 2, 2), ('tower', 840, 2), ('cabin', 1680, 2)): lay(n, K[n + '_c'], K[n + '_a'], x, y)
PS, PO = patch(); lay('patch', np.stack([PS, PO, PO], -1) ** 2 * SCALE, np.ones_like(PS), 1240, 488); lay('wall', np.repeat(WALLT[..., None], 3, 2) * SCALE, np.ones_like(WALLT), 1440, 488)
def cap():   # the sky overhead, as a card laid over one would show it: up to a slope of 1.25 at its edge's middle
    import importlib.util; sp = importlib.util.spec_from_file_location('park', os.path.join(HERE, 'hall-park.py')); K = importlib.util.module_from_spec(sp); sp.loader.exec_module(K); u, v = np.meshgrid(*[(np.arange(384) + .5) / 384 * 2 - 1] * 2); q = K.unit(np.stack([u / 1.2, 0 * u + 1, v / 1.2], -1).reshape(-1, 3)); return K.sky(q).reshape(384, 384, 3)
lay('cap', cap() / 2.5, np.ones((384, 384)), 846, 488)
picture('bits', C, Al, 88, 90); Q = np.load(TMP + 'leaves.npz'); lf = np.concatenate([Q['a'], Q['b']]); b = io.BytesIO(); Image.fromarray((np.clip(lf, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=72, method=6); images['leaves'] = [blob(b.getvalue()), len(b.getvalue()), 'image/webp']; say('leaves', lf.shape, len(b.getvalue()) // 1024, 'KB'); b = io.BytesIO(); Image.fromarray(np.load(TMP + 'figures.npz')['a']).save(b, 'WEBP', quality=80, method=6); images['figures'] = [blob(b.getvalue()), len(b.getvalue()), 'image/webp']; say('figures', len(b.getvalue()) // 1024, 'KB'); b = io.BytesIO(); Image.fromarray(np.load(TMP + 'figures.npz')['feet']).save(b, 'WEBP', quality=92, method=6); images['feet'] = [blob(b.getvalue()), len(b.getvalue()), 'image/webp']; meta['bits'] = spots; meta['scale'] = SCALE; meta['probe'] = PROBE; meta['board'] = BOARD; meta['patch'] = PATCH
js = json.dumps(dict(meshes={}, arrays=arrays, images=images, meta=meta), separators=(',', ':')).encode(); head = b'FUT1' + struct.pack('<I', len(js)) + js; head += b'\0' * (-len(head) % 4); raw = head + b''.join(blobs); out = os.path.join(HERE, '../../data/hall.bin'); os.makedirs(os.path.dirname(out), exist_ok=True); z = gzip.compress(raw, 9, mtime=0); open(out, 'wb').write(z); say('hall.bin', len(raw) // 1024, 'KB,', len(z) // 1024, 'KB packed')
