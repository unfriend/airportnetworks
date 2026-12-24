"""shark.py: a copper shark (Carcharhinus brachyurus), the kind that follows the sardines along South Africa: a body lofted from its side and top
outlines, its fins as thin blades with their own outlines (proportions of the total length after FAO's species catalogue: first dorsal fin over the
end of the pectorals' base, no ridge between the dorsals, long pectorals, an upper tail lobe a quarter of the length). Length 1, snout towards +x, up +y."""
import numpy as np
from scipy.interpolate import PchipInterpolator, CubicSpline
from kit import F, smin, smax, smoothstep, solid, bake, Scene, Noise, lin, lerp, say
#         s     back   belly  half width
PROF = np.array([[0, .0000, .0000, .0000], [.004, .0060, .0050, .0100], [.012, .0115, .0085, .0185], [.03, .0190, .0135, .0290], [.06, .0290, .0215, .0400], [.10, .0410, .0325, .0495], [.15, .0535, .0435, .0560], [.21, .0640, .0530, .0600], [.28, .0710, .0590, .0605], [.36, .0725, .0600, .0580], [.44, .0670, .0560, .0520], [.52, .0570, .0475, .0430], [.60, .0440, .0370, .0325], [.68, .0305, .0260, .0215], [.74, .0215, .0190, .0145], [.785, .0190, .0170, .0118], [.81, .0165, .0150, .0088], [.84, .0110, .0100, .0052], [.87, .0040, .0040, .0024], [.89, .0010, .0010, .0010]])
top, bot, wid = [PchipInterpolator(PROF[:, 0], PROF[:, i]) for i in (1, 2, 3)]
mid = lambda s: .004 - .010 * smoothstep(.18, .0, s) + .010 * smoothstep(.62, .84, s)   # (the snout points a little down, the tail's stalk rises)
def curve(P, n=14):
    """a closed outline: each run of points joined by a smooth curve, a new run at every None"""
    out = []; run = []
    for p in list(P) + [None]:
        if p is None:
            if len(run) > 1: r = np.array(run, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(r, axis=0), axis=1))]; out.append((CubicSpline(t, r) if len(r) > 2 else (lambda q, r=r, t=t: r[0] + (r[1] - r[0]) * (q / t[-1])[:, None]))(np.linspace(0, t[-1], n)))
            run = [run[-1]] if run else []
        else: run.append(p)
    return np.concatenate(out).astype(F)
def poly(P, x, y):
    """signed way to an outline (negative inside)"""
    a = P; b = np.roll(P, -1, 0); d = np.full(len(x), 1e9, F); ins = np.zeros(len(x), bool)
    for (ax, ay), (bx, by) in zip(a, b):
        ex, ey = bx - ax, by - ay; q = ex * ex + ey * ey
        if q < 1e-12: continue
        wx, wy = x - ax, y - ay; t = np.clip((wx * ex + wy * ey) / q, 0, 1); d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2); c = (ay > y) != (by > y); ins ^= c & (x < ex * (y - ay) / (ey if ey else 1e-12) + ax)
    d = np.sqrt(d); return np.where(ins, -d, d)
def blade(P, x, y, n, t0, root, tip, edge=.022):
    """a thin blade: outline P in (x, y), half as thick as t0 at its root and thinner towards its tip, sharp at the edge"""
    d = poly(P, x, y); u = np.clip((y - root) / (tip - root), 0, 1); h = np.maximum(t0 * (1 - .72 * u) * np.sqrt(np.clip(-d / edge, 0, 1)), .0020); return np.where(d < 0, np.abs(n) - h, np.sqrt(d * d + n * n) - .0020)
DORS1 = curve([(.292, .050), (.330, .098), (.372, .150), (.412, .177), None, (.417, .173), (.408, .140), (.411, .108), (.438, .078), None, (.440, .074), (.415, .066), (.400, .040)])
DORS2 = curve([(.655, .022), (.675, .042), (.697, .054), None, (.699, .052), (.697, .043), (.722, .033), None, (.722, .031), (.700, .027), (.690, .012)])
ANAL = curve([(.640, -.018), (.665, -.042), (.692, -.060), None, (.694, -.058), (.690, -.045), (.716, -.034), None, (.716, -.031), (.695, -.026), (.684, -.010)])
TAIL = curve([(.775, .010), (.840, .046), (.915, .108), (.985, .176), None, (.989, .175), (.984, .152), (.972, .136), None, (.966, .139), (.938, .087), (.900, .036), (.884, .012), None, (.884, .010), (.889, -.030), (.898, -.074), None, (.895, -.077), (.862, -.056), (.825, -.026), (.785, -.004)])
# (span outwards, along the body)
PEC = curve([(-.02, .218), (.05, .246), (.12, .302), (.182, .372), None, (.182, .377), (.135, .362), (.085, .336), (.050, .322), None, (.045, .324), (.018, .322), (-.02, .300)])
PEL = curve([(-.012, .500), (.018, .515), (.048, .545), None, (.049, .549), (.036, .558), (.014, .572), None, (.010, .572), (-.012, .550)])
def side(X, P, at, out, t0, tip):
    """a pair of blades: root at (y, z) = at, out of the body along (down, sideways)"""
    z = np.abs(X[:, 2]); o = np.array(out) / np.hypot(*out); u = (X[:, 1] - at[0]) * o[0] + (z - at[1]) * o[1]; n = -(X[:, 1] - at[0]) * o[1] + (z - at[1]) * o[0]; return blade(P, u, X[:, 0] * 0 + .5 - X[:, 0], n - .03 * np.clip(u, 0, 1) ** 1.5, t0, 0, tip, .018)
def field(X):
    s = .5 - X[:, 0]; q = np.clip(s, 0, .885); y = X[:, 1] - mid(q); z = np.abs(X[:, 2]); h = np.where(y > 0, top(q), bot(q)) + 1e-4; w = wid(q) + 1e-4
    e = 2.0 + .25 * smoothstep(.02, .10, q) * smoothstep(.7, .5, q); r = ((np.abs(y) / h) ** e + (z / w) ** e) ** (1 / e); d = (r - 1) * np.minimum(h, w) * .92; d = np.where((s < 0) | (s > .885), np.maximum(d, np.maximum(-s, s - .885)), d)
    # the gills' slits, the mouth, the eyes
    for i, g in enumerate((.172, .186, .199, .211, .222)): sl = np.hypot((s - g - .10 * (y + .004) ** 2 / .03 - .06 * (y - .0)) * 1.0, np.maximum(np.abs(y + .002) - .024, 0) * .9) - .0011; d = smax(d, -np.maximum(sl, np.abs(r - 1) * np.minimum(h, w) - .0055), .0012)
    m = np.abs(np.hypot((s - .098) / 1.35, z) - .031); m = np.maximum(m - .0010, np.maximum(s - .098, y + .002)); d = smax(d, -np.maximum(m, -(r - .86) * h), .0010)
    ey = np.sqrt((s - .0745) ** 2 + (y - .0040) ** 2 + (z - .0405) ** 2) - .0062; d = smin(d, ey, .0015)
    k = .010; d = smin(d, blade(DORS1, s, X[:, 1], X[:, 2], .0078, .06, .178), k); d = smin(d, blade(TAIL, s, X[:, 1], X[:, 2], .0060, .0, .30, .03), .006)
    d = smin(d, blade(DORS2, s, X[:, 1], X[:, 2], .0034, .02, .056, .012), .005); d = smin(d, blade(ANAL * np.array([1, -1], F), s, -X[:, 1], X[:, 2], .0034, .02, .062, .012), .005)
    d = smin(d, side(X, PEC, (-.030, .046), (-.36, 1), .0074, .185), .009); d = smin(d, side(X, PEL, (-.046, .020), (-.75, 1), .0036, .05), .006); return d.astype(F)
def colour(m):
    """dark above, white below, the white reaching up in a band along the flank; dusky tips"""
    P, N = m.pos, m.nrm; s = .5 - P[:, 0]; n = Noise(3); y = P[:, 1] - mid(np.clip(s, 0, 1)); h = np.maximum(top(np.clip(s, 0, .885)) + bot(np.clip(s, 0, .885)), .02)
    v = y / h + .055 * n.fbm(P, 16, 3) + .02 * n.fbm(P, 60, 2); line = -.08 + .10 * np.exp(-((s - .50) / .07) ** 2) - .10 * smoothstep(.10, .0, s) + .03 * np.sin(s * 40); up = smoothstep(line - .05, line + .07, v)
    fin = smoothstep(-.004, .008, np.abs(P[:, 2]) - wid(np.clip(s, 0, .885))) * (s < .6); up = lerp(up, smoothstep(-.15, .25, N[:, 1]), fin); up = np.where(s > .80, smoothstep(-.06, .0, P[:, 1] + .02), up)
    back, white = lin('#5c625c'), lin('#dfe3de'); spot = 1 + .16 * n.fbm(P, 9, 3) + .10 * n.fbm(P, 90, 2); c = back * spot[:, None] * (1 - up[:, None] * 0) * up[:, None] + white * (1 + .05 * n.fbm(P, 30, 2))[:, None] * (1 - up[:, None])
    tipd = np.clip(np.maximum(np.maximum(smoothstep(.150, .178, P[:, 1]) * (s < .5), smoothstep(.15, .182, np.hypot(np.abs(P[:, 2]) - .046, P[:, 1] + .03)) * (s < .5)), smoothstep(.15, .177, P[:, 1]) * (s > .8)), 0, 1); c = c * (1 - .45 * tipd)[:, None]
    eye = np.sqrt((s - .0745) ** 2 + (y - .0040) ** 2 + (np.abs(P[:, 2]) - .0405) ** 2) < .0072; c[eye] = lin('#0c0d0e'); m.set(col=np.clip(c, 0, 1), gloss=np.where(eye, 1., .45), thin=np.clip(fin, 0, 1), room=np.round(15 * tipd)); return m
def shark(tris):
    m = solid(field, (-.53, -.13, -.26), (.53, .21, .26), .0021, tris, e=.0009); colour(m); say('corners', len(m.pos)); return bake(m, Scene([m]), (.1, 1, .1), rays=96, reach=.12, thick=.012)
if __name__ == '__main__':
    import sys; from kit import pack; ms = {'shark': shark(int(sys.argv[2]) if len(sys.argv) > 2 else 12000)}; pack(sys.argv[1] if len(sys.argv) > 1 else '/tmp/shark.bin', ms)
