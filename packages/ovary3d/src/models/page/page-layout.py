# The one layout of the page (sets/page.js, sets/bench.js): every thing on the slice as a solid in space that the plane z = 0 cuts.
# The painted picture (page-paint.py), the solid bodies (page.mjs), the hand-drawn rings, the squares' colours, the paint and the
# neighbour network all read page-layout.json, which this file writes. Drawn by us, from no donor's slide; not to scale.
# usage: python page-layout.py    (writes page-layout.json beside it)
# One unit is one unit of the scene: the page is W wide and H high, its middle at 0, 0. Shapes (page-shape.py and page.mjs read
# them the same way): 'round': centre c, half sizes r, turned by `turn` in the page's plane, its outline 1 + waves(direction);
# 'lobed': balls melted together (k), pushed in and out by waves(place); 'tube': points with a radius each, a wall.
import json, math, os
import numpy as np
here = os.environ.get('OVARY3D_PAGE') or os.path.dirname(os.path.abspath(__file__))   # (the work folder: every file these three write)
W, H = 3.0, 2.03125
K = [[.62, .55, .56], [-.71, .60, .37], [.23, -.81, .54], [.48, .29, -.83], [-.35, -.52, -.78], [.91, -.33, .25]]   # the waves' directions

def make(seed, old):
    R = np.random.default_rng(seed); U = lambda a, b: float(R.uniform(a, b))
    things = []
    def add(kind, shape, **k): k = dict(kind=kind, shape=shape, id=len(things), ph=[round(U(0, 6.283), 3) for _ in range(6)], **k); things.append(k); return k
    # the tissue's own outline: angle -> radius, an almond with its flat side (where the stalk was) below
    ow = [[1, .055, 2.6], [2, .020, .9], [3, .018, U(0, 6.28)], [5, .010, U(0, 6.28)], [9, .0045 if not old else .012, U(0, 6.28)], [17, .003 if not old else .009, U(0, 6.28)], [31, .0018, U(0, 6.28)]]
    ax = [1.40, .93] if not old else [1.24, .80]
    out = dict(a=ax, waves=ow, flat=[-.80, .10] if not old else [-.70, .10])
    TH = np.linspace(0, 2 * np.pi, 1441); lo, kf = out['flat']; ey = ax[1] * np.sin(TH); ey = lo + kf * np.logaddexp(0, (ey - lo) / kf); ws = 1 + sum(w * np.sin(n * TH + p) for n, w, p in ow); RX, RY = ax[0] * np.cos(TH) * ws, ey * ws
    def rim(x, y):   # rough distance in from the rim, for placing things
        i = int(np.argmin((RX - x) ** 2 + (RY - y) ** 2)); d = math.hypot(RX[i] - x, RY[i] - y); return d if x * RX[i] + y * RY[i] < RX[i] ** 2 + RY[i] ** 2 else -d
    def free(x, y, r, gap=.02):
        for t in things:
            c = t['c']; 
            if t['shape'] == 'tube': 
                if t.get('sec') and math.hypot(x - t['sec'][0], y - t['sec'][1]) < r + t['sec'][2] + gap: return False
            elif math.hypot(x - c[0], y - c[1]) < r + max(t['r'][:2]) * 1.08 + gap: return False
        return True
    # ------------------------------------------------------------------ the store's rooms: follicles, by stage
    def follicle(stage, x, y, r, z=0., sq=1., turn=0., wob=.02, egg=None):
        return add('follicle', 'round', stage=stage, c=[x, y, z], r=[r * sq, r / sq, r], turn=turn, wob=wob, freq=2.2, egg=egg)
    if not old:
        follicle('antral', -.655, .225, .375, z=-.03, sq=1.08, turn=.45, wob=.028, egg=[.50, -.44, .02])
        follicle('antral', 1.02, .015, .232, z=.02, sq=1.17, turn=1.35, wob=.035, egg=[.52, .28, .0])
        follicle('secondary', .335, .545, .138, z=.0, sq=1.05, turn=.3)
        follicle('secondary', -1.135, -.13, .108, z=.01, sq=1.08, turn=1.2)
        follicle('primary', .020, .715, .058, sq=1.03)
        follicle('primary', .590, .640, .054, sq=1.05, turn=.8)
        follicle('primary', 1.000, .420, .056, sq=1.05, turn=.5)
        n = 0; k = 0
        spots = [(-.40, .80), (-.13, .82), (.17, .84), (.47, .82), (.86, .66), (-.95, .60), (1.20, .30), (-1.27, .10), (.72, .73), (-1.22, -.28)]   # little groups, as they lie
        while n < 27 and k < 4000:
            k += 1; s = spots[int(U(0, len(spots)))]; x = s[0] + U(-.12, .12); y = s[1] + U(-.075, .075); d = rim(x, y); r = U(.0235, .031)
            if d < .062 or d > .20 or not free(x, y, r, .012): continue
            follicle('resting', x, y, r, z=U(-.004, .004), sq=U(1., 1.12), turn=U(0, 3.1), wob=.03); n += 1
    else:
        follicle('resting', -.30, .69, .027, sq=1.05); follicle('atretic', .62, .47, .115, z=.01, sq=1.2, turn=.4, wob=.07)
    # ------------------------------------------------------------------ the scars: lobes folded round a middle
    def scar(x, y, rx, ry, turn, n, z=0.):
        b = [[0., 0., 0., .50 * min(rx, ry)]]; a0 = U(0, 6.28); ca, sa = math.cos(turn), math.sin(turn); a = a0; st = 6.283 / n
        while a < a0 + 6.283 - .3 * st:   # lobes of uneven size, one after another round the middle
            f = U(.55, 1.45); rr = min(.50, .30 * f + .07); a += .5 * st * f; e = 1 - rr * U(.86, 1.06)
            b.append([e * rx * math.cos(a), e * ry * math.sin(a), U(-.12, .12) * ry, rr * min(rx, ry) * (1.02 if rx < 1.35 * ry else 1.12)]); a += .5 * st * f
        for q in range(n // 3): t = U(0, 6.28); b.append([.42 * rx * math.cos(t), .42 * ry * math.sin(t), 0., U(.24, .36) * min(rx, ry)])
        for s in (-1, 1):   # and lobes above and below the cut
            for i in range(max(3, n // 2)):
                a = a0 + 6.283 * (i + .35 * s) / max(3, n // 2) + U(-.25, .25); b.append([.46 * rx * math.cos(a), .46 * ry * math.sin(a), s * U(.40, .56) * ry, U(.36, .46) * ry])
        balls = [[round(x + ca * p[0] - sa * p[1], 4), round(y + sa * p[0] + ca * p[1], 4), round(z + p[2], 4), round(p[3], 4)] for p in b]
        return add('albicans', 'lobed', c=[x, y, z], r=[rx, ry, min(rx, ry)], turn=turn, balls=balls, k=round(.050 * min(rx, ry) + .003, 4), wob=round(.026 * min(rx, ry) + .001, 4), freq=round(9 / min(rx, ry), 2))
    if not old:
        scar(.300, -.105, .345, .225, .32, 11); scar(-.520, -.420, .195, .128, .25, 8); scar(.770, .400, .150, .108, -.65, 8); scar(-.085, .275, .092, .066, 1.0, 7); scar(.800, -.440, .090, .064, .3, 6)
    else:
        for p in [(-.62, .20, .27, .20, .4, 10), (.10, .28, .20, .15, -.3, 9), (.56, -.02, .25, .17, .5, 10), (-.13, -.16, .17, .125, 1.1, 8), (-.93, -.10, .13, .10, .2, 7), (.95, .16, .12, .085, -.6, 7), (-.42, .53, .115, .075, .2, 7), (.27, .60, .10, .065, -.2, 6), (-.56, -.31, .11, .08, -.4, 7), (.24, -.36, .10, .075, .7, 6), (.90, -.27, .095, .07, .3, 6), (-.92, .37, .07, .05, .9, 6)]: scar(*p)
    # ------------------------------------------------------------------ small sacs of fluid
    def cyst(x, y, r, sq, turn): add('cyst', 'round', c=[x, y, U(-.01, .01)], r=[r * sq, r / sq, r], turn=turn, wob=.045, freq=2.6)
    if not old: cyst(.105, .455, .070, 1.14, .7); cyst(-.930, -.400, .058, 1.18, 1.2)
    if old: cyst(-.05, .57, .062, 1.15, .4); cyst(.80, .42, .05, 1.1, 1.)
    # ------------------------------------------------------------------ vessels: from the stalk below and behind, through the page, on to the front
    def vessel(sort, x, y, r, tilt, az, wall, lead=.34, tail=.30, bend=.25, flat=1.):
        # crosses the page at x, y; tilt: how far it leans from straight through (0) to along the page (1.4), towards az
        d = np.array([math.sin(tilt) * math.cos(az), math.sin(tilt) * math.sin(az), math.cos(tilt)]); side = np.array([-math.sin(az), math.cos(az), 0.])
        root = np.array([.05 + .30 * x, -.62 + .10 * y, -.62]); P = []
        n = 26
        for i in range(n):   # behind: it bends towards the stalk
            t = -1 + i / n; s = -t; p = np.array([x, y, 0.]) + d * (t * lead) + side * (bend * .22 * lead * math.sin(3.1 * t)); q = root; w = s * s * (.62 if s > 0 else 0); P.append((*(p * (1 - w) + q * w), r * (1 + .30 * s)))
        for i in range(n + 1):
            t = i / n; p = np.array([x, y, 0.]) + d * (t * tail) + side * (bend * .22 * tail * math.sin(2.7 * t)) + np.array([0, .10 * t * t * tail, 0]); P.append((*p, r * (1 - .28 * t)))
        sec = [x, y, r / max(.45, math.cos(tilt))]
        v = add('vessel', 'tube', sort=sort, c=[x, y, 0.], r=[r, r, r], pts=[[round(float(q), 4) for q in p] for p in P], wall=wall, wob=round(.05 * r if sort == 'artery' else .16 * r, 5), freq=round((1.1 if sort == 'artery' else 1.6) / r, 2), sec=sec)
        # twigs, in front of the page and behind it
        v['twigs'] = []
        for j in range(2 if r > .05 else 1):
            i = n + int(U(.35, .8) * n) if j == 0 else int(U(.3, .6) * n); p0 = np.array(P[i][:3]); r0 = P[i][3] * U(.52, .66); tdir = np.array(P[min(i + 1, len(P) - 1)][:3]) - np.array(P[i - 1][:3]); tdir /= np.linalg.norm(tdir); s = side * (1 if U(0, 1) < .5 else -1) * U(.7, 1.1) + np.array([U(-.4, .4), U(-.2, .5), 0]); ln = U(.12, .20) + 1.2 * r
            T = []
            for q in range(13):
                t = q / 12; p = p0 + tdir * (ln * t * .75) + s * (ln * t * (.45 + .55 * t)); T.append([round(float(e), 4) for e in (*p, r0 * (1 - .35 * t))])
            if i < n and max(p[2] for p in T) > -.03: continue   # (a twig behind stays behind)
            if i >= n and min(p[2] for p in T) < .03: continue
            v['twigs'].append(T)
        return v
    if not old:
        vessel('artery', -.170, -.600, .080, .35, 2.0, .46); vessel('vein', .110, -.590, .104, .62, -.6, .15, bend=.5); vessel('artery', .385, -.560, .058, .75, .5, .46)
        vessel('vein', .610, -.545, .066, .95, .9, .17, bend=.4); vessel('artery', -.300, -.200, .046, .9, 2.6, .45); vessel('vein', -.160, -.290, .054, .8, 1.9, .17, bend=.4)
        vessel('artery', -.800, -.560, .040, .55, 2.4, .46); vessel('vein', -.720, -.255, .040, 1.05, 2.9, .18); vessel('artery', -.115, .050, .036, .6, -.3, .45)
        vessel('artery', .600, .190, .040, .5, 1.1, .46); vessel('vein', .470, .285, .036, .85, .4, .18); vessel('artery', .720, -.180, .032, .65, 1.6, .46)
        vessel('vein', .215, .215, .034, .7, .8, .18); vessel('artery', -.185, .440, .026, .6, 2.1, .46); vessel('vein', .660, -.010, .030, .8, 1.3, .18); vessel('artery', .500, -.390, .028, .5, 1.0, .46)
        vessel('artery', -.930, -.160, .023, .5, 2.7, .46); vessel('vein', -.500, -.640, .040, .6, 2.2, .18); vessel('vein', -.010, -.400, .028, .5, .3, .18); vessel('artery', -.270, -.450, .024, .8, .9, .46)
    else:
        vessel('artery', -.150, -.520, .070, .35, 2.0, .60); vessel('vein', .070, -.565, .060, .55, -.6, .2, bend=.5); vessel('artery', .420, -.500, .052, .7, .5, .62); vessel('artery', -.400, -.500, .040, .8, 2.6, .6)
        vessel('artery', .270, .010, .034, .5, 1.1, .6); vessel('vein', .640, -.350, .034, .85, .4, .2); vessel('artery', -.340, .010 + .02, .030, .65, 1.6, .6)
    # ------------------------------------------------------------------ the cells that tidy up: a few together, mostly near scars
    near = [t for t in things if t['kind'] == 'albicans']; n = 0; k = 0; want = 26 if not old else 16
    while n < want and k < 9000:
        k += 1; s = near[int(U(0, len(near)))]; a = U(0, 6.283); e = U(1.12, 1.75); x = s['c'][0] + s['r'][0] * e * math.cos(a); y = s['c'][1] + s['r'][1] * e * math.sin(a); r = U(.021, .030)
        if k % 5 == 0: x, y = U(-1.1, 1.1), U(-.6, .6)
        if rim(x, y) < .16 or not free(x, y, r, .016) or y < -.66: continue
        add('macrophage', 'round', c=[x, y, U(-.005, .005)], r=[r * U(.9, 1.2), r * U(.85, 1.1), r * .9], turn=U(0, 3.1), wob=.17, freq=2.9); n += 1
    for t in things:   # the egg: place and radius, the walls round it, its nucleus where the cut meets it
        if t['kind'] != 'follicle': continue
        r = (t['r'][0] * t['r'][1]) ** .5
        if t['stage'] == 'antral':
            ca, sa = math.cos(t['turn']), math.sin(t['turn']); ex, ey = t['egg'][0] * t['r'][0], t['egg'][1] * t['r'][1]; big = r > .33
            t['egg'] = [t['c'][0] + ca * ex - sa * ey, t['c'][1] + sa * ex + ca * ey, 0., .066 if big else .056]; t['theca'] = .046 if big else .036; t['gran'] = .058 if big else .048
        else: t['egg'] = [t['c'][0] + .06 * r * U(-1, 1), t['c'][1] + .06 * r * U(-1, 1), t['c'][2], {'secondary': .37, 'primary': .60, 'resting': .84, 'atretic': .3}[t['stage']] * r]
        a = U(0, 6.28); t['nuc'] = [round(.30 * t['egg'][3] * math.cos(a), 4), round(.30 * t['egg'][3] * math.sin(a), 4), 1 if t['stage'] in ('antral', 'secondary') or U(0, 1) < .72 else 0]; t['egg'] = [round(float(v), 4) for v in t['egg']]
    for t in things:
        for q in ('c', 'r'): t[q] = [round(float(v), 4) for v in t[q]]
        t['turn'] = round(float(t.get('turn', 0)), 3)
    return dict(seed=seed, outline=out, things=things)

L = dict(W=W, H=H, waves=K, kinds=['vessel', 'macrophage', 'albicans', 'follicle', 'cyst'], young=make(5, False), old=make(23, True))
json.dump(L, open(os.path.join(here, 'page-layout.json'), 'w'), separators=(',', ':'))
for k in ('young', 'old'):
    c = {}; 
    for t in L[k]['things']: c[t['kind']] = c.get(t['kind'], 0) + 1
    print(k, c)
