# The one layout of the page (sets/page.js, sets/bench.js): every thing on the slice as a solid in a slab of tissue, 2 T thick, that the plane z = 0 cuts.
# The painted picture (page-paint.py), the block the page thickens into (page.mjs, sets/page.js), the hand-drawn rings, the squares' colours, the
# paint and the neighbour network all read page-layout.json, which this file writes. Drawn by us, from no donor's slide; not to scale.
# usage: python page-layout.py    (writes page-layout.json beside it)
# One unit is one unit of the scene: the page is W wide and H high, its middle at 0, 0. Shapes (page-paint.py, page.mjs and sets/page.js read
# them the same way): 'round': centre c, half sizes r, turned by `turn` in the page's plane, its outline 1 + waves(direction);
# 'lobed': balls melted together (k), pushed in and out by waves(place); 'tube': points with a radius each, a wall, from the slab's back face
# (z = -T) to its front (z = T), and twigs. Nothing leaves the slab or the tissue's outline (rim: its corners, one a step round from 0).
import json, math, os
import numpy as np
here = os.environ.get('OVARY3D_PAGE') or os.path.dirname(os.path.abspath(__file__))   # (the work folder: every file these three write)
W, H, T = 3.0, 2.03125, .33
K = [[.62, .55, .56], [-.71, .60, .37], [.23, -.81, .54], [.48, .29, -.83], [-.35, -.52, -.78], [.91, -.33, .25]]   # the waves' directions

def make(seed, old):
    R = np.random.default_rng(seed); U = lambda a, b: float(R.uniform(a, b))
    things = []
    def add(kind, shape, **k): k = dict(kind=kind, shape=shape, id=len(things), ph=[round(U(0, 6.283), 3) for _ in range(6)], **k); things.append(k); return k
    # the tissue's own outline: an almond with shallow bumps and a few narrow clefts, its flat side (where the stalk was) below
    ow = [[1, .050, 2.6], [2, .022, .9], [3, .022, U(0, 6.28)], [4, .014, U(0, 6.28)], [6, .012, U(0, 6.28)], [9, .0070, U(0, 6.28)], [14, .0045, U(0, 6.28)], [23, .0022, U(0, 6.28)], [41, .0011, U(0, 6.28)]]
    if old: ow = [[n, w * (1 if n < 4 else 2.1), p] for n, w, p in ow]
    ax = [1.40, .93] if not old else [1.24, .80]; lo, kf = [-.80, .10] if not old else [-.70, .10]
    NR = 1440; TH = np.arange(NR) * 2 * np.pi / NR; ey = ax[1] * np.sin(TH); ey = lo + kf * np.logaddexp(0, (ey - lo) / kf); ws = 1 + sum(w * np.sin(n * TH + p) for n, w, p in ow)
    for a, dp, wd in ([(1.02, .036, .026), (2.33, .026, .020), (.20, .020, .022)] if not old else [(.80, .075, .020), (1.34, .050, .014), (1.95, .085, .022), (2.62, .060, .016), (.22, .055, .018), (3.30, .040, .015)]):   # clefts where the skin dips in
        q = np.angle(np.exp(1j * (TH - a))); ws -= dp * np.exp(-(q / wd) ** 2) - .25 * dp * np.exp(-(q / (3.2 * wd)) ** 2)
    RX, RY = ax[0] * np.cos(TH) * ws, ey * ws
    def rim(x, y):   # rough distance in from the rim, for placing things
        i = int(np.argmin((RX - x) ** 2 + (RY - y) ** 2)); d = math.hypot(RX[i] - x, RY[i] - y); return d if x * RX[i] + y * RY[i] < RX[i] ** 2 + RY[i] ** 2 else -d
    def free(x, y, r, gap=.02):
        for t in things:
            c = t['c']
            if t['shape'] == 'tube':
                if t.get('sec') and math.hypot(x - t['sec'][0], y - t['sec'][1]) < r + t['sec'][2] + gap: return False
            elif math.hypot(x - c[0], y - c[1]) < r + max(t['r'][:2]) * 1.08 + gap: return False
        return True
    # ------------------------------------------------------------------ the store's rooms: follicles, by stage
    def follicle(stage, x, y, r, z=0., sq=1., turn=0., wob=.02, egg=None, rz=None):
        return add('follicle', 'round', stage=stage, c=[x, y, z], r=[r * sq, r / sq, rz or min(r, T - .02 - abs(z))], turn=turn, wob=wob, freq=2.2, egg=egg)
    if not old:
        follicle('antral', -.640, .185, .345, sq=1.09, turn=.42, wob=.034, egg=[.50, -.44, 0.], rz=.300)
        follicle('antral', 1.000, .015, .218, z=.02, sq=1.18, turn=1.30, wob=.042, egg=[.10, .52, -.135], rz=.215)      # its egg lies behind the page: only the block shows it
        follicle('secondary', .335, .545, .130, sq=1.05, turn=.3, wob=.028)
        follicle('secondary', -1.130, -.150, .090, z=.052, sq=1.10, turn=1.2, wob=.04, egg=[0., 0., .055])      # cut past its egg
        follicle('primary', .045, .690, .046, sq=1.04)
        follicle('primary', .690, .585, .042, sq=1.06, turn=.8)
        follicle('primary', 1.080, .385, .044, sq=1.05, turn=.5)
        follicle('atretic', -.985, -.420, .085, sq=1.22, turn=.6, wob=.09)
        n = 0; k = 0
        spots = [(2.10, .15, 13), (1.72, .21, 5), (1.45, .14, 11), (1.14, .11, 2), (.86, .19, 12), (.52, .12, 3), (2.46, .12, 7), (2.84, .13, 3), (3.36, .11, 3), (.12, .10, 1), (1.86, .34, 2), (.70, .30, 2)]   # little groups, as they lie, not in a row: angle, how deep, how many
        for a, dp, m in spots:
            i = int(a / (2 * np.pi) * NR); got = 0; k = 0; l = math.hypot(RX[i], RY[i])
            while got < m and k < 900:
                k += 1; a2 = a + (.034 + .0045 * m) * float(R.standard_normal()); i = int((a2 % 6.283) / (2 * np.pi) * NR); l = math.hypot(RX[i], RY[i]); e = 1 - (dp + .062 * float(R.standard_normal())) / l * 1.12; x, y = RX[i] * e, RY[i] * e
                d = rim(x, y); r = .0215 * math.exp(.13 * float(R.standard_normal())); cut = 1. if U(0, 1) < .62 else U(.55, .9)      # (some are cut near their edge: smaller, no egg's nucleus)
                if d < .055 or d > .42 or abs(x - .335) < .215 and abs(y - .545) < .200 and U(0, 1) < .75 or not free(x, y, r, .005): continue
                follicle('resting', x, y, r, z=r * math.sqrt(1 - cut * cut) * (1 if U(0, 1) < .5 else -1), sq=U(1., 1.14), turn=U(0, 3.1), wob=.04, rz=r)['cut'] = round(cut, 3); got += 1
    else:
        follicle('resting', .20, .60, .0215, sq=1.05); follicle('atretic', .62, .45, .105, sq=1.25, turn=.4, wob=.10)
    # ------------------------------------------------------------------ the scars: a small body folded like a brain, lobes round a middle
    def scar(x, y, rx, ry, turn, n, z=0.):
        rz = min(rx, ry, T - .03) ; b = []; ca, sa = math.cos(turn), math.sin(turn); m = min(rx, ry); a = U(0, 6.28); a1 = a + 6.283; st = 6.283 / n
        while a < a1 - .35 * st:   # the lobes the page cuts: uneven, one after another round the middle
            f = U(.62, 1.42); rr = .245 * f ** .8 * (1 if n < 11 else 11 / n) ** .7; a += .5 * st * f; e = 1 - rr * U(.92, 1.10)
            b.append([e * rx * math.cos(a), e * ry * math.sin(a), U(-.10, .10) * rz, rr * m * (1.0 + .25 * min(1, max(0, rx / ry - 1)) * abs(math.sin(a)))]); a += .5 * st * f
        for q in range(max(4, n // 2)): t = U(0, 6.28); e = U(.30, .56); b.append([e * rx * math.cos(t), e * ry * math.sin(t), U(-.1, .1) * rz, U(.24, .34) * m])
        b.append([0., 0., 0., .46 * m])
        for s in (-1, 1):   # and lobes over and under it, to the poles
            for lat, c in ((.62, max(6, int(n * .72))), (1.12, max(3, n // 3))):
                for i in range(c): a = 6.283 * (i + U(-.22, .22)) / c + s; f = U(.75, 1.3); rr = .26 * f; e = 1 - rr; b.append([e * rx * math.cos(a) * math.cos(lat), e * ry * math.sin(a) * math.cos(lat), s * e * rz * math.sin(lat), rr * m])
        balls = [[round(x + ca * p[0] - sa * p[1], 4), round(y + sa * p[0] + ca * p[1], 4), round(z + p[2], 4), round(p[3], 4)] for p in b]
        return add('albicans', 'lobed', c=[x, y, z], r=[rx, ry, rz], turn=turn, balls=balls, k=round(.030 * m + .002, 4), wob=round(.030 * m + .001, 4), freq=round(9 / m, 2))
    if not old:
        scar(.300, -.115, .330, .220, .32, 15); scar(-.500, -.440, .190, .125, .25, 11); scar(.720, .335, .140, .100, -.65, 10); scar(-.095, .235, .090, .064, 1.0, 8); scar(.790, -.460, .092, .062, .3, 8)
    else:
        for p in [(-.62, .20, .27, .20, .4, 14), (.10, .28, .20, .15, -.3, 12), (.56, -.02, .25, .17, .5, 13), (-.13, -.16, .17, .125, 1.1, 10), (-.93, -.10, .13, .10, .2, 9), (.95, .16, .12, .085, -.6, 9), (-.42, .53, .115, .075, .2, 9), (.24, .02, .070, .05, .9, 7), (-.52, -.33, .15, .10, -.5, 10), (.36, .52, .085, .06, .4, 8)]: scar(*p)
    # ------------------------------------------------------------------ small sacs of fluid
    def cyst(x, y, r, sq, turn): add('cyst', 'round', c=[x, y, U(-.01, .01)], r=[r * sq, r / sq, r], turn=turn, wob=.06, freq=2.6)
    if not old: cyst(.095, .430, .058, 1.16, .7); cyst(-.785, -.260, .046, 1.20, 1.2)
    if old: cyst(-.05, .57, .056, 1.15, .4); cyst(.80, .42, .046, 1.1, 1.)
    # ------------------------------------------------------------------ vessels: through the whole slab, face to face, round what is in their way
    paths = []; ZS = np.linspace(-T, T, 41); mid = 20
    def inside(p, r):   # how far a place is from every solid (under 0: in it) and from the rim
        for t in things:
            if t['shape'] == 'tube': continue
            c = t['c']; e = np.array([p[0] - c[0], p[1] - c[1], p[2] - c[2]]); q = max(t['r'][0], t['r'][1]) * 1.07; k = math.sqrt((e[0] ** 2 + e[1] ** 2) / q ** 2 + (e[2] / (t['r'][2] * 1.05)) ** 2); yield (k - 1) * q - r, e, k
    def vessel(sort, x, y, r, tilt, az, wall, flat=1.):
        # crosses the page at x, y, leaning by `tilt` towards az; wavy, the arteries more (they are coiled in the middle of an ovary)
        w = (.20 if sort == 'artery' else .12) * U(.7, 1.3); p1, p2 = U(0, 6.28), U(0, 6.28); P = []
        for z in ZS: P.append([x + math.tan(tilt) * math.cos(az) * z + w * .30 * (math.sin(9.5 * z + p1) - math.sin(p1)), y + math.tan(tilt) * math.sin(az) * z + w * .30 * (math.sin(8.2 * z + p2) - math.sin(p2)), z, r * (1 - .55 * abs(z) / T * (.6 if z < 0 else 1))])
        P = np.array(P); home = P.copy()
        for it in range(260):   # pushed out of what stands there, pulled smooth, held where the page cuts it
            F = np.zeros_like(P)
            for i, p in enumerate(P):
                for d, e, k in inside(p, p[3] + .012):
                    if d < 0: h = math.hypot(e[0], e[1]) + 1e-6; F[i, :2] += -d * .5 * e[:2] / h
                d = rim(p[0], p[1]) - p[3] - .035
                if d < 0: F[i, :2] += -(-d) * .5 * p[:2] / math.hypot(p[0], p[1])
                for Q, _ in paths:
                    e = p[:3] - Q[:, :3]; l = np.sqrt((e ** 2).sum(1)); j = int(np.argmin(l - Q[:, 3])); d = l[j] - Q[j, 3] - p[3] - .008
                    if d < 0: h = math.hypot(e[j, 0], e[j, 1]) + 1e-6; F[i, :2] += -d * .5 * e[j, :2] / h
            P[:, :2] += F[:, :2]; S = P.copy(); S[1:-1, :2] = .5 * P[1:-1, :2] + .25 * (P[:-2, :2] + P[2:, :2]); P[1:-1, :2] = S[1:-1, :2]; P[:, :2] += .02 * (home[:, :2] - P[:, :2]); P[mid, :2] = [x, y]
        for q in range(14): P[1:-1, :2] = .5 * P[1:-1, :2] + .25 * (P[:-2, :2] + P[2:, :2])      # (no kink where it was held)
        P[:, :2] += (np.array([x, y]) - P[mid, :2]) * np.exp(-(ZS / .14) ** 2)[:, None]
        bad = sum(1 for i, p in enumerate(P) if any(d < -.012 for d, _, _ in inside(p, p[3])) or rim(p[0], p[1]) < p[3])
        dz = (P[mid + 1, :3] - P[mid - 1, :3]); cs = abs(dz[2]) / np.linalg.norm(dz); sec = [x, y, r / max(.62, cs)]
        if bad > 2: print('  a vessel runs into something', sort, x, y, bad)
        v = add('vessel', 'tube', sort=sort, c=[x, y, 0.], r=[r, r, r], pts=[[round(float(q), 4) for q in p] for p in P], wall=wall, wob=round(.05 * r if sort == 'artery' else .16 * r, 5), freq=round((1.1 if sort == 'artery' else 1.6) / r, 2), sec=[round(float(q), 4) for q in sec])
        paths.append((P, len(things) - 1)); v['twigs'] = []; return v
    def twigs():   # fine branches, each in one half of the slab, ending thin
        for P, id in paths:
            for s in (-1, 1):
                for tr in range(14):
                    i = mid + s * int(U(5, 15)); p0 = P[i]; a = U(0, 6.28); r0 = p0[3] * U(.42, .60); ln = U(.10, .22) + 1.6 * p0[3]; z1 = p0[2] + s * U(-.03, .10); tw = [p0[:3].tolist() + [r0]]; ok = True
                    for q in range(1, 10):
                        k = q / 9; b = a + .9 * math.sin(2.2 * k + tr); p = [tw[-1][0] + ln / 9 * math.cos(b), tw[-1][1] + ln / 9 * math.sin(b), p0[2] + (z1 - p0[2]) * k, r0 * (1 - .72 * k)]
                        if abs(p[2]) < .035 or abs(p[2]) > T - .02 or rim(p[0], p[1]) < .05 or any(d < 0 for d, _, _ in inside(p, p[3] + .006)) or k > .25 and any(np.min(np.sqrt(((np.array(p[:3]) - Q[:, :3]) ** 2).sum(1)) - Q[:, 3]) < p[3] + .004 for Q, _ in paths): ok = False; break
                        tw.append(p)
                    if ok: things[id]['twigs'].append([[round(float(e), 4) for e in p] for p in tw]); break
    if not old:
        for v in [('artery', -.170, -.610, .070, .30, 2.0, .46), ('vein', .100, -.600, .092, .42, -.6, .15), ('artery', .345, -.570, .052, .45, .5, .46), ('vein', .565, -.560, .060, .50, .9, .17), ('artery', -.215, -.215, .044, .55, 2.6, .45), ('vein', -.120, -.330, .050, .50, 1.9, .17),
                  ('artery', -.700, -.600, .034, .45, 2.4, .46), ('vein', -.735, -.445, .034, .60, 2.9, .18), ('artery', -.120, .040, .034, .40, -.3, .45), ('artery', .505, .165, .036, .40, 1.1, .46), ('vein', .400, .235, .032, .50, .4, .18), ('artery', .710, -.150, .030, .50, 1.6, .46),
                  ('vein', .190, .200, .030, .45, .8, .18), ('artery', -.235, .400, .023, .45, 2.1, .46), ('vein', .680, .010, .028, .50, 1.3, .18), ('artery', .520, -.390, .026, .40, 1.0, .46), ('artery', -.900, -.280, .021, .40, 2.7, .46), ('vein', -.420, -.650, .038, .50, 2.2, .18),
                  ('vein', .020, -.420, .026, .40, .3, .18), ('artery', -.255, -.420, .022, .50, .9, .46), ('artery', .055, -.360, .020, .45, 1.6, .46), ('artery', -.035, -.480, .024, .35, 2.4, .48), ('artery', .245, -.440, .022, .5, .2, .46), ('vein', .640, -.340, .026, .5, 2.0, .18), ('artery', -.330, -.120, .020, .5, 1.2, .46), ('vein', .930, -.330, .024, .4, 1.0, .18), ('artery', .955, -.255, .017, .4, 2., .46), ('vein', -.160, .555, .020, .4, .9, .2)]: vessel(*v)
    else:
        for v in [('artery', -.150, -.520, .062, .30, 2.0, .60), ('vein', .070, -.560, .054, .45, -.6, .2), ('artery', .420, -.490, .046, .45, .5, .62), ('artery', -.330, -.540, .036, .5, 2.6, .6), ('artery', .300, -.180, .030, .4, 1.1, .6), ('vein', .640, -.350, .032, .5, .4, .2), ('artery', -.330, .010, .028, .45, 1.6, .6), ('artery', .160, -.390, .022, .4, 1., .62)]: vessel(*v)
    twigs()
    # ------------------------------------------------------------------ the cells that tidy up: a few together, mostly near scars
    near = [t for t in things if t['kind'] == 'albicans']; n = 0; k = 0; want = 30 if not old else 16
    while n < want and k < 9000:
        k += 1; s = near[int(U(0, len(near)))]; a = U(0, 6.283); e = U(1.12, 1.75); x = s['c'][0] + s['r'][0] * e * math.cos(a); y = s['c'][1] + s['r'][1] * e * math.sin(a); r = U(.0165, .0245)
        if k % 5 == 0: x, y = U(-1.1, 1.1), U(-.6, .6)
        if rim(x, y) < .16 or not free(x, y, r, .010) or y < -.66: continue
        add('macrophage', 'round', c=[x, y, U(-.005, .005)], r=[r * U(.9, 1.2), r * U(.85, 1.1), r * .9], turn=U(0, 3.1), wob=.17, freq=2.9); n += 1
    for t in things:   # the egg: place and radius, the walls round it, its nucleus where the cut meets it
        if t['kind'] != 'follicle': continue
        r = (t['r'][0] * t['r'][1]) ** .5; cz = t['c'][2]
        if t['stage'] == 'antral':
            ca, sa = math.cos(t['turn']), math.sin(t['turn']); ex, ey = t['egg'][0] * t['r'][0], t['egg'][1] * t['r'][1]; big = r > .30
            t['egg'] = [t['c'][0] + ca * ex - sa * ey, t['c'][1] + sa * ex + ca * ey, t['egg'][2], .060 if big else .048]; t['theca'] = .044 if big else .032; t['gran'] = .050 if big else .040
        elif t.get('egg'): t['egg'] = [t['c'][0], t['c'][1], cz + t['egg'][2], .36 * r]
        else: t['egg'] = [t['c'][0] + .06 * r * U(-1, 1), t['c'][1] + .06 * r * U(-1, 1), cz, {'secondary': .37, 'primary': .60, 'resting': .84, 'atretic': .3}[t['stage']] * r]
        a = U(0, 6.28); t['nuc'] = [round(.30 * t['egg'][3] * math.cos(a), 4), round(.30 * t['egg'][3] * math.sin(a), 4), 1 if t['stage'] in ('antral', 'secondary') or t.get('cut', U(0, 1)) >= .95 and U(0, 1) < .8 else 0]; t['egg'] = [round(float(v), 4) for v in t['egg']]
    for t in things:
        for q in ('c', 'r'): t[q] = [round(float(v), 4) for v in t[q]]
        t['turn'] = round(float(t.get('turn', 0)), 3)
    return dict(seed=seed, rim=[[round(float(a), 4), round(float(b), 4)] for a, b in zip(RX, RY)], low=-.42 if not old else -.40, things=things)

L = dict(W=W, H=H, T=T, waves=K, kinds=['vessel', 'macrophage', 'albicans', 'follicle', 'cyst'], young=make(5, False), old=make(23, True))
json.dump(L, open(os.path.join(here, 'page-layout.json'), 'w'), separators=(',', ':'))
for k in ('young', 'old'):
    c = {}
    for t in L[k]['things']: c[t['kind']] = c.get(t['kind'], 0) + 1
    print(k, c, sum(len(t.get('twigs', [])) for t in L[k]['things']), 'twigs')
