"""The four cells that are lit in the cut beside the measured one (the way down the brain: src/notes/br_cell.md): one of layer II, one of III, one of the giants of V, one of VI, each with its trunk going up to the skin
and its tuft under it, as cells filled one by one with a dye are seen in a thick slice. Drawn by us, not measured: their depths, the size of their bodies and how far their branches reach are those of the published
numbers (notes/br_block.md, "The numbers"). They are grown in the cortex rolled out flat (along the skin, down from it) and laid into the cut by the same net the picture of the rim is laid by (br_open.py), so a trunk
goes the way the pictured ones about it go.   python br_open.py; python br_lit.py   -> data/br_lit.bin. Micrometres, block frame (br_grow.py); the cut stands at z -150."""
from br_grow import *
from br_grove import Lines
WORK = os.environ['BR_WORK']
def net():
    """(along the skin, down from it) -> the block's x, y; and along the skin where a place of the skin's x is"""
    o = np.load(os.path.join(WORK, 'open.npz')); X, D, u = o['X'] * 1000, o['D'], o['u']; k = np.abs(X[:, 0, 0]) < 4000; k &= np.abs(u - u[np.argmin(np.abs(X[:, 0, 0]) + 1e3 * (X[:, 0, 1] < -2500))]) < 5000; X, D, u = X[k], D[k], u[k]
    def at(a, d):
        i = np.clip(np.interp(a, u, np.arange(len(u))), 0, len(u) - 1.001); j = i.astype(int); f = i - j; o = np.zeros((len(a), 2))
        for e, w in ((j, 1 - f), (j + 1, f)):
            for q in range(len(a)): c = e[q]; o[q] += w[q] * np.array([np.interp(d[q], D[c], X[c, :, 0]), np.interp(d[q], D[c], X[c, :, 1])])
        return o
    X = np.concatenate([X, X[:, -1:] + (X[:, -1:] - X[:, -3:-2])], 1); D = np.concatenate([D, D[:, -1:] + (D[:, -1:] - D[:, -3:-2])], 1)   # (a little further, straight on)
    return at, lambda x: float(np.interp(x, X[:, 0, 0], u))
def cell(L, r, x, d, z, h, foot, tuft, c, key, tip=60., lean=0., feet=6):
    """h: half its body's width; foot, tuft: how far the branches at its foot and under the skin reach; lean: how far its trunk leans to the side; feet: how many branches leave its foot. A pyramid that goes over into its trunk, which is a third as wide; no two of its branches alike"""
    p = np.array([x, -d, z]); up = norm(np.array([[lean, 1., .5 * lean]]))[0]; w3 = np.array([0, 0, 1.]); side = norm(np.cross(up, w3)[None])[0]
    prof = np.array([(-1.18, .04), (-1.10, .45), (-.92, .80), (-.62, 1.), (-.25, .97), (.2, .82), (.75, .66), (1.4, .52), (2.2, .42), (3.2, .355), (4.6, .315)]); L.add(p + np.outer(prof[:, 0] * h, up), prof[:, 1] * h, c, 12)
    T = walks((p + up * 4.5 * h)[None], up[None], (d - 4.5 * h - tip - .45 * tuft) * 1.02, h * .315, h * .17, np.array([[0, 1., 0]]), .0022, .020, 34., mix_(key, 3)); L.walks(T, c, 7); e = T[0][-1]
    n = 5; A = walks(np.repeat(e[None], n, 0), norm(np.stack([np.array([-1.15, -.45, .1, .75, 1.3]) + r.normal(0, .16, n), np.full(n, .85), r.normal(0, .4, n)], 1)), tuft * np.array([.95, .6, 1.1, .7, .85]) * r.uniform(.8, 1.2, n), h * .13, .8, np.array([[0, 1., 0]] * n), .0008, .040, 26., mix_(np.arange(n), key, 4)); L.walks(A, c * .97, 5)
    m, q, w, rt, k = points_on(A, 1.5, .15, .6, 5); L.walks(walks(q, norm(w + .75 * way_(k, 6) * [1, .4, .7]), tuft * (.2 + .55 * u_(k, 7)), rt * .75, .5, None, 0, .05, 26., k), c * .92, 4)
    # side branches along the trunk, slanting up, long and short, more of them low down
    m, q, w, rt, k = points_on(T, 3 + d / 330, .03, .72, 8); s = np.where(u_(k, 9) < .5, -1., 1.); E = walks(q, norm(np.stack([s, .55 + .5 * u_(k, 10), 1.1 * (u_(k, 11) - .5)], 1)), foot * (.22 + .75 * u_(k, 12) ** 2), np.minimum(rt * .55, h * .13), .6, None, 0, .045, 24., k); L.walks(E, c * .93, 5)
    m, q, w, rt, k = points_on(E, .7, .3, .7, 28); L.walks(walks(q, norm(w + .6 * way_(k, 29)), foot * (.12 + .3 * u_(k, 30)), rt * .7, .5, None, 0, .05, 24., k), c * .9, 4)
    # the branches at its foot: a few, thick where they leave it, of very different length, each parting once or twice
    n = feet; a = (np.arange(n) + r.uniform(-.35, .35, n)) / n * 2 * np.pi + r.uniform(0, 6); fall = r.uniform(-.95, -.05, n); V = norm(np.outer(np.cos(a), side) + np.outer(np.sin(a) * .6, w3) + np.outer(fall, up)); B = walks(p - up * h * .62 + V * h * .55, V, foot * r.uniform(.45, 1.2, n), h * .34, .7, np.tile(-up[None], (n, 1)), .0006, .035, 20., mix_(np.arange(n), key, 13), 2.2); L.walks(B, c * .98, 7)
    m, q, w, rt, k = points_on(B, 1.7, .10, .55, 14); O = walks(q, norm(w + .60 * way_(k, 15)), foot * (.25 + .55 * u_(k, 16)), np.minimum(rt * .72, h * .16), .55, None, 0, .045, 22., k); L.walks(O, c * .94, 5)
    m, q, w, rt, k = points_on(O, .7, .2, .6, 17); L.walks(walks(q, norm(w + .65 * way_(k, 18)), foot * (.15 + .3 * u_(k, 19)), rt * .7, .5, None, 0, .05, 24., k), c * .9, 4)
    # its own long cable, down to the white
    L.walks(walks((p - up * h * 1.1)[None], -up[None], max(300., min(1500., 3050 - d)), min(1.6, h * .10), .8, np.array([[0, -1., 0]]), .003, .022, 40., mix_(key, 20)), c * .85, 5)
# what: at which x of the skin, how deep, in front of the cut's middle; half the body's width; how far the foot and the tuft reach; its tone; its lean and its feet
LIT = [(900, 430, -40, 9., 150, 190, '#ffe3d6', .30, 5), (-800, 1240, -60, 15.5, 260, 260, '#ffdcc4', -.10, 6), (500, 1950, -30, 28., 400, 380, '#ffe9cf', .07, 7), (-370, 2480, -50, 11.5, 190, 170, '#f3d9e0', -.22, 5)]
def make():
    at, along = net(); r = rng(17); P, R, C, S, W = [], [], [], [], []
    for i, (x, d, z, h, foot, tuft, c, lean, feet) in enumerate(LIT):
        L = Lines(); cell(L, r, along(x), d, z, h, foot, tuft, lin(c), 900 + i, lean=lean, feet=feet)
        for p, q, k, s in zip(L.P, L.R, L.C, L.S):
            dd = -p[:, 1]; j = np.where((dd < 9) | (dd > 3300))[0]; n = j[0] if len(j) else len(p)
            if n < 3: continue
            p, q, dd = p[:n], q[:n], dd[:n]; v = np.zeros((n, 3)); v[:, :2] = at(p[:, 0], dd); zz = p[:, 2]; zz = -143 + np.abs(zz + 143); v[:, 2] = np.minimum(zz, 95 - np.maximum(0, zz - 95) * .5)   # (none goes behind the cut, none stands far before it)
            P.append(v); R.append(q); C.append(k); S.append(s); W.append(i)
    say('lit', len(P), 'lines', sum(map(len, P)), 'points', sum((len(p) - 1) * s * 2 for p, s in zip(P, S)), 'triangles'); return P, R, C, S, W
if __name__ == '__main__':
    P, R, C, S, W = make(); step = 10; dd = np.concatenate([np.diff(a, axis=0, prepend=np.zeros((1, 3), a.dtype)) for a in (np.round(p * step).astype(np.int32) for p in P)]).astype(np.int16)
    film(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'br_lit.bin'), arrays=dict(p=dd.T.ravel(), r=np.clip(np.round(np.sqrt(np.concatenate(R) / 30) * 255), 1, 255).astype(np.uint8), n=np.array([len(p) for p in P], np.uint16), s=np.array(S, np.uint8), c=np.clip(np.sqrt(np.array(C)) * 255 + .5, 0, 255).astype(np.uint8).ravel(), w=np.array(W, np.uint8)), meta=dict(step=step, thick=30))
