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
def cell(L, r, x, d, z, h, foot, tuft, c, key, tip=70.):
    """h: half its body's width; foot, tuft: how far the branches at its foot and under the skin reach"""
    p = np.array([x, -d, z]); up = np.array([0, 1., 0]); side = np.array([1., 0, 0]); w3 = np.array([0, 0, 1.]); down = np.tile(-up[None], (1, 1))
    prof = np.array([(-1.05, .05), (-.96, .42), (-.72, .75), (-.38, .95), (0, 1.), (.45, .87), (.95, .66), (1.6, .46), (2.6, .34), (3.8, .27)]); L.add(p + np.outer(prof[:, 0] * h, up), prof[:, 1] * h, c, 8)
    T = walks((p + up * 3.7 * h)[None], up[None], d - 3.7 * h - tip - .32 * tuft, h * .27, h * .15, up[None], .0035, .012, 34., mix_(key, 3)); L.walks(T, c, 5); e = T[0][-1]
    n = 7; A = walks(np.repeat(e[None], n, 0), norm(np.stack([np.linspace(-1.1, 1.1, n) + r.normal(0, .12, n), np.full(n, .8), r.normal(0, .5, n)], 1)), tuft * r.uniform(.7, 1.15, n), h * .15, .5, np.tile(up[None], (n, 1)), .0012, .045, 26., mix_(np.arange(n), key, 4)); L.walks(A, c * .96, 4)
    m, q, w, rt, k = points_on(A, 1.6, .15, .7, 5); L.walks(walks(q, norm(w + .8 * way_(k, 6) * [1, .5, .8]), tuft * (.25 + .4 * u_(k, 7)), rt * .8, .4, None, 0, .06, 26., k), c * .9, 3)
    # short side branches along the trunk's lower half
    m, q, w, rt, k = points_on(T, 5 + d / 260, .02, .55, 8); s = np.where(u_(k, 9) < .5, -1., 1.); L.walks(walks(q, norm(np.stack([s, .55 + .3 * u_(k, 10), .9 * (u_(k, 11) - .5)], 1)), foot * (.35 + .4 * u_(k, 12)), np.minimum(rt * .55, 1.3), .4, None, 0, .055, 24., k), c * .9, 3)
    # the branches at its foot: seven to nine, each parting twice
    n = 8; a = (np.arange(n) + r.uniform(-.25, .25, n)) / n * 2 * np.pi; fall = r.uniform(-.75, .12, n); V = norm(np.outer(np.cos(a), side) + np.outer(np.sin(a) * .7, w3) + np.outer(fall, up)); B = walks(p + V * h * .3 - up * h * .42, V, foot * r.uniform(.75, 1.1, n), h * .40, .6, np.tile(-up[None], (n, 1)), .0008, .045, 20., mix_(np.arange(n), key, 13), 2.6); L.walks(B, c * .97, 5)
    m, q, w, rt, k = points_on(B, 2.6, .08, .5, 14); O = walks(q, norm(w + .62 * way_(k, 15)), foot * (.35 + .40 * u_(k, 16)), np.minimum(rt * .8, 1.5), .45, None, 0, .055, 22., k); L.walks(O, c * .92, 4)
    m, q, w, rt, k = points_on(O, .8, .15, .55, 17); L.walks(walks(q, norm(w + .7 * way_(k, 18)), foot * (.2 + .25 * u_(k, 19)), rt * .8, .4, None, 0, .06, 24., k), c * .86, 3)
    # its own long cable, down to the white
    L.walks(walks((p - up * h * 1.02)[None], -up[None], max(300., min(1500., 3050 - d)), .9, .7, -up[None], .002, .03, 40., mix_(key, 20)), c * .82, 3)
# what: at which x of the skin, how deep, in front of the cut's middle; half the body's width; how far the foot and the tuft reach; its tone
LIT = [(900, 400, -40, 7.5, 150, 170, '#ffe3d6'), (-800, 1280, -60, 12.5, 250, 230, '#ffdcc4'), (500, 1960, -30, 21., 340, 330, '#ffe9cf'), (-370, 2480, -50, 10.5, 210, 170, '#f3d9e0')]
def make():
    at, along = net(); r = rng(17); P, R, C, S, W = [], [], [], [], []
    for i, (x, d, z, h, foot, tuft, c) in enumerate(LIT):
        L = Lines(); cell(L, r, along(x), d, z, h, foot, tuft, lin(c), 900 + i); bodies = 0
        for p, q, k, s in zip(L.P, L.R, L.C, L.S):
            dd = -p[:, 1]; j = np.where((dd < 9) | (dd > 3300))[0]; n = j[0] if len(j) else len(p)
            if n < 3: continue
            p, q, dd = p[:n], q[:n], dd[:n]; v = np.zeros((n, 3)); v[:, :2] = at(p[:, 0], dd); zz = p[:, 2]; zz = -143 + np.abs(zz + 143); v[:, 2] = np.minimum(zz, 95 - np.maximum(0, zz - 95) * .5)   # (none goes behind the cut, none stands far before it)
            P.append(v); R.append(q); C.append(k); S.append(s); W.append(i)
    say('lit', len(P), 'lines', sum(map(len, P)), 'points', sum((len(p) - 1) * s * 2 for p, s in zip(P, S)), 'triangles'); return P, R, C, S, W
if __name__ == '__main__':
    P, R, C, S, W = make(); step = 10; dd = np.concatenate([np.diff(a, axis=0, prepend=np.zeros((1, 3), a.dtype)) for a in (np.round(p * step).astype(np.int32) for p in P)]).astype(np.int16)
    film(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'br_lit.bin'), arrays=dict(p=dd.T.ravel(), r=np.clip(np.round(np.sqrt(np.concatenate(R) / 12) * 255), 1, 255).astype(np.uint8), n=np.array([len(p) for p in P], np.uint16), s=np.array(S, np.uint8), c=np.clip(np.sqrt(np.array(C)) * 255 + .5, 0, 255).astype(np.uint8).ravel(), w=np.array(W, np.uint8)), meta=dict(step=step))
