"""The two scenes of soft living matter, sculpted as fields and cut open by one plane each, as an electron microscope shows them:
  synapse (one unit = 1 micrometre): an axon's swelling with its vesicles, the gap, the thorn (spine) on its branch, a glial cell's veil round them
  cone (one unit = about 8 micrometres): the tip of a growing nerve fibre, its rails and fingers, on the surfaces of the cells it crosses
Each has a second state on the same corners (p1): the thorn grown, the fibre turned; the cone a third (p2): its rails come loose on one side.
usage: python soft.py [--only synapse|cone]   -> data/synapse.bin, data/cone.bin
"""
import os, sys
from kit import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data') + '/'
KEY = norm(np.array([-.52, .74, .43])); A3 = lambda *v: np.array(v, F)
def arg(k, d): return sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
def paint(m, gloss, col, mem=1): m.set(gloss=F(gloss), room=F(0), mem=F(mem) if np.isscalar(mem) else mem, col=lin(col) if isinstance(col, str) else col); return m
def mix2(a, b, t): return lin(a)[None] * (1 - t[:, None]) + lin(b)[None] * t[:, None]
def grain(m, c, amp, f, seed=21): n = Noise(seed); return np.clip(c * (1 + amp * n.fbm(m.pos, f, 3))[:, None], 0, 1)
def seg(P, a, b, ra, rb=None):
    rb = ra if rb is None else rb; a, b = A3(*a), A3(*b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)
def ell(P, c, r): c, r = A3(*c), A3(*r); q = (P - c) / r; k = np.linalg.norm(q, axis=1); g = np.linalg.norm(q / r, axis=1); return k * (k - 1) / np.maximum(g, 1e-6)
def states(ms, warps, rays, reach, thick, ctx=None):
    """Lights the meshes together in every state; warps: the places of the other states."""
    out = join(ms); allp = [out.pos] + [w(out) for w in warps]; ex = []
    for k, p in enumerate(allp):
        q = Mesh(p.astype(F), out.idx); n = out.nrm if k == 0 else fix(q, out, p); b = Mesh(p.astype(F), out.idx, n); bake(b, Scene([b] + (ctx or [])), KEY, rays=rays, reach=reach, thick=thick, soft=.2); even(b, 'ao'); even(b, 'sky'); even(b, 'key'); ex.append(b)
        say('light', k)
    out.set(**{k: ex[0].at[k] for k in ('ao', 'sky', 'key', 'thin')}); return out, ex
def fix(q, m, p):
    """The normals of a moved mesh: the old ones turned as the surface round them turned."""
    n0 = Mesh(m.pos, m.idx).normals() if False else None; a = facen(m.pos, m.idx, len(m.pos)); b = facen(p, m.idx, len(m.pos)); v = np.cross(a, b); c = (a * b).sum(1); k = 1 / np.maximum(1 + c, .05); n = m.nrm; r = n * c[:, None] + np.cross(v, n) + v * ((v * n).sum(1) * k)[:, None]; return norm(r).astype(F)
def facen(p, idx, n): f = np.cross(p[idx[:, 1]] - p[idx[:, 0]], p[idx[:, 2]] - p[idx[:, 0]]); o = np.zeros((n, 3)); [np.add.at(o, idx[:, i], f) for i in range(3)]; return norm(o)
def write(name, m, ex, more, extra=None):
    order = np.arange(len(m.pos)); fr = float(max(np.abs(e.pos).max() for e in ex)); n = len(m.pos); q16 = lambda p: np.concatenate([np.round(p / fr * 32767), np.zeros((n, 1))], 1).astype(np.int16).ravel(); q8 = lambda v: np.concatenate([np.round(np.clip(v, -1, 1) * 127), np.zeros((n, 1))], 1).astype(np.int8).ravel(); b8 = lambda e: np.clip(np.round(np.stack([e.at['ao'], e.at['sky'], e.at['key'], m.at['gloss']], 1) * 255), 0, 255).astype(np.uint8).ravel(); M = dict(more)
    for k, e in enumerate(ex[1:], 1): M[f'p{k}'] = q16(e.pos); M[f'n{k}'] = q8(e.nrm); M[f'l{k}'] = b8(e)
    pack(OUT + name + '.bin', {name: m}, more=M, extra=extra, frame=fr, ordered=True)

# ---------------------------------------------------------------- the synapse --
def synapse():
    n1, n2, n3 = Noise(3), Noise(4), Noise(5); T = .015; CN, CD = norm(A3(.10, .13, .985)), .10; cut = lambda P: P @ CN - CD
    # the gap: a gently bowed plate; dy > 0 above it. The two faces stand .014 either side of it, over a disc, and part beyond it
    GY = lambda P: P[:, 1] + .02 + .16 * (P[:, 0] + .02) ** 2 + .14 * P[:, 2] ** 2 - .02 * np.sin(P[:, 0] * 9)
    ax = [(-1.5, .56, -.10), (-.75, .48, -.04), (0, .44, 0), (.72, .52, -.04), (1.5, .78, -.20)]
    def pre(P):
        d = ell(P, (0, .40, 0), (.56, .43, .46)); d = smin(d, smin(smin(seg(P, ax[0], ax[1], .10, .105), seg(P, ax[1], ax[2], .105, .2), F(.08)), smin(seg(P, ax[2], ax[3], .2, .10), seg(P, ax[3], ax[4], .10, .115), F(.08)), F(.10)), F(.14)); d = d + .030 * n1.fbm(P, 2.6, 2) + .008 * n2(P, 9); return smax(d, .014 - GY(P), F(.05))
    def post(P):
        d = ell(P, (0, -.24, 0), (.36, .27, .33)); neck = smin(seg(P, (0, -.35, 0), (.03, -.62, -.02), .10, .078), seg(P, (.03, -.62, -.02), (.06, -.98, -.04), .078, .12), F(.05)); d = smin(d, neck, F(.10)); sh = smin(seg(P, (-1.6, -1.30, -.20), (0, -1.24, -.06), .27, .285), seg(P, (0, -1.24, -.06), (1.6, -1.36, -.16), .285, .25), F(.1)); d = smin(d, sh, F(.13)); d = d + .020 * n2.fbm(P, 3.4, 2) + .006 * n1(P, 10); return smax(d, GY(P) + .014, F(.04))
    def glia(P):
        d = smin(pre(P), post(P), F(.06)); lo = d - .030; w = .030 + .05 * smoothstep(-.1, .5, n3(P, 1.5)); veil = smax(-lo, lo - w, F(.012)); ang = np.arctan2(P[:, 2], P[:, 0]); m = .10 + .22 * n3.fbm(P, 1.7, 2) - .32 * smoothstep(-.35, -.05, P[:, 1]) * smoothstep(.85, .40, P[:, 1]) + .5 * smoothstep(-.55, -.95, P[:, 1]) + .7 * smoothstep(.55, .85, P[:, 1]) + .5 * smoothstep(.55, .9, np.abs(P[:, 0])); body = seg(P, (.95, -.42, -.62), (.30, -.20, -.52), .26, .08); return smin(smax(veil, m, F(.05)), smax(body + .03 * n3.fbm(P, 3, 2), -lo, F(.02)), F(.05))
    def shell(f, nrm_sign=1): return lambda P: smax(np.abs(f(P) + T / 2) - T / 2, cut(P), F(.0035))
    def mk(f, tris, c0, c1, lo, hi, h=.0095, gl=.5, g=.14): m = solid(shell(f), lo, hi, h, tris, e=.004); s = f(m.pos); mem = np.clip((s + T / 2) / (T / 2), -1, 1); return paint(m, gl, grain(m, mix2(c0, c1, smoothstep(-.3, .3, mem)), g, 6), mem)
    A = mk(pre, 26000, '#4a3f86', '#8f86d8', [-1.52, -.1, -.6], [1.52, 1.02, .35]); B = mk(post, 28000, '#8a3f33', '#e6a284', [-1.52, -1.62, -.55], [1.52, .05, .4]); say('two cells')
    gf = lambda P: smax(glia(P), cut(P) + .0, F(.004)); G = solid(gf, [-1.0, -1.05, -.95], [1.25, .95, .2], .013, 17000, e=.006); c = cut(G.pos) > -.006; G = paint(G, .42, grain(G, np.where(c[:, None], lin('#4d6f7c')[None], lin('#3d6a78')[None]), .2, 5)); out = [A, B, G]
    # the dense plates on both sides of the gap
    psd = lambda P: smax(np.abs(GY(P) + .046) - .014 - .006 * n2(P, 26), np.sqrt((P[:, 0] / .245) ** 2 + (P[:, 2] / .23) ** 2) * .24 - .24 + .02 * n1(P, 7), F(.008)); m = solid(lambda P: smax(psd(P), cut(P), F(.003)), [-.3, -.16, -.3], [.3, .04, .2], .006, 4200, e=.004); out.append(paint(m, .3, grain(m, np.broadcast_to(lin('#6d2136'), (len(m.pos), 3)), .3, 30)))
    r = rng(5); pts = []
    for _ in range(4000):
        x, z = (r.random(2) * 2 - 1) * [.23, .22]
        if (x / .23) ** 2 + (z / .22) ** 2 > 1 or any((x - a) ** 2 + (z - b) ** 2 < .058 ** 2 for a, b in pts): continue
        pts.append((x, z))
    yg = lambda x, z: -(.02 + .16 * (x + .02) ** 2 + .14 * z ** 2 - .02 * np.sin(x * 9)); dens = []
    for x, z in pts:
        p = A3(x, yg(x, z) + .030, z)
        if cut(p[None])[0] < -.012: b = ball(1, .017); dens.append(b.moved(np.eye(3) * [1, .9, 1], p))
    m = join(dens); out.append(paint(m, .3, '#3b2f6e'))
    # the mitochondrion in the swelling, and one in the branch, cut through
    def mito(c, d, L, R, seed, tris):
        d = norm(A3(*d)); c = A3(*c); c = c - CN * (cut(c[None])[0] + .3 * R); d = norm(d - CN * (d @ CN)); side = norm(np.cross(d, CN)); nn = Noise(seed); r = rng(seed); ks = []; s = -L - .4 * R
        while s < L + .4 * R: ks.append((s, r.choice([-1, 1]), r.uniform(-.6, .8), r.uniform(-.5, .5), .0038)); s += r.uniform(.018, .034)
        def f(P, full=False):
            q = P - c; s_ = q @ d + .3 * (q @ side) ** 2; l = q @ side; w = np.linalg.norm(q - np.clip(q @ d, -L, L)[:, None] * d, axis=1); o = w - R * (1 + .06 * nn(P, 10)); so = np.abs(o + .004) - .004; inn = o + .016; si = np.abs(inn) - .0034; cr = np.full(len(P), 1., F); wob = .008 * nn(P, 17)
            for sk, sd, far, tilt, th in ks: cr = np.minimum(cr, smax(np.abs(s_ - sk - tilt * l + wob) - th, (-l * sd - R * far) * .9, F(.004)))
            cr = np.maximum(cr, inn); fl = np.maximum(inn, cut(P) + .034 + .004 * nn(P, 30)); i = smin(smin(si, cr, F(.003)), fl, F(.004))
            return (o, inn, fl, i, so) if full else smax(np.minimum(so, i), cut(P), F(.0018))
        e = np.abs(d) * (L + R) + R + .02; m = solid(f, c - e, c + e, .0042, tris, e=.002, least=120); o, inn, fl, i, so = f(m.pos, True); k = smoothstep(.002, -.0006, fl) * (cut(m.pos) < -.012); om = so < i; mem = np.where(om, np.clip((o + .004) / .004, -1, 1), np.clip(inn / .0034, -1, 1)); c_ = np.where(om[:, None], lin('#cf6a45')[None], lin('#f0a878')[None]); return paint(m, .5, grain(m, lerp(c_, lin('#4c1c1c')[None], k[:, None]), .12, 12), mem)
    out += [mito((.13, .62, 0), (1, .12, 0), .20, .105, 7, 8000), mito((-.55, -1.33, 0), (1, .03, 0), .34, .10, 9, 8500)]; say('mitochondria')
    # rails along the branch, a fine scaffold (actin) in the thorn, a smooth reticulum in the branch
    rails = []; 
    for i in range(9): a = r.random() * 6.28; q = .05 + .13 * r.random(); y, z = -1.27 + q * np.sin(a) * .9, -.16 + min(q * np.cos(a), .10); C = np.array([[x, y - .035 * x * x * .5 + .012 * np.sin(x * 2 + i), z + .012 * np.cos(x * 1.7 + i)] for x in np.linspace(-1.5, 1.5, 26)], F); rails.append(tube(C, .0125, 6))
    m = join(rails); keep = cut(m.pos) < .0; m.idx = m.idx[keep[m.idx].all(1)]; out.append(paint(tidy(m), .5, '#6fb3a6'))
    act = []; hd = lambda p: post(p[None].astype(F))[0]
    for i in range(110):
        p = A3(*(r.normal(size=3) * [.17, .13, .13] + [0, -.23, -.06])) if i > 16 else A3(.02 * r.normal() + .01, -.40 - .5 * r.random(), -.02 + .025 * r.normal()); d = norm(r.normal(size=3) + [0, 1.2, 0]); L = r.uniform(.07, .2); C = spline(np.array([p + d * L * t + r.normal(size=3) * .008 for t in (-.5, 0, .5)]), 5)
        if all(hd(c) < -.026 and cut(c[None])[0] < -.006 for c in C): act.append(tube(C, .0042, 4))
    out.append(paint(join(act), .4, '#f3c2a4')); say('scaffold', len(act))
    # the receptors on the thorn's face: a small post each
    posts = []; tips = []
    for x, z in [(x, z) for x, z in ((np.array(p) * 1.12) for p in pts)]:
        p = A3(x, yg(x, z) - .014, z)
        if cut(p[None])[0] < -.008: posts.append(join([tube(np.array([p + [0, -.012, 0], p + [0, .010, 0]], F), .0052, 5), ball(0, .0085).moved(np.eye(3), p + A3(.0045, .013, 0)), ball(0, .0085).moved(np.eye(3), p + A3(-.0045, .013, .002))])); tips.append(p + A3(0, .016, 0))
    out.append(paint(join(posts), .5, '#58b7d8')); tips = np.array(tips, F)
    # ---- the thorn grown: wider about its axis, pushed down from the gap, its neck shorter
    def warp(P):
        P = np.asarray(P, np.float64); y = P[:, 1]; k = np.where(y > -.01, np.exp(-np.maximum(y, 0) / .28) * .55, smoothstep(-.80, -.40, y)); far = np.hypot(P[:, 0], P[:, 2]); k = k * np.exp(-np.maximum(far - .42, 0) / .30); d = -np.minimum(y + .02, 0); g = np.interp(d, [0, .5, .78, 1.0, 3], [0, .69, .86, 1.0, 3]); o = P.copy(); o[:, 0] *= 1 + .36 * k; o[:, 2] = P[:, 2] + .30 * k * (P[:, 2] - .10) ; ins = np.exp(-np.maximum(far - .42, 0) / .25); o[:, 1] = np.where(y < -.02, y + (d - g) * ins, y); return o
    m, ex = states(out, [lambda q: warp(q.pos)], 110, .32, .035); say(f'synapse {m.tris} triangles, {len(m.pos)} corners')
    # ---- the vesicles: balls (place, radius), a colour and the light on them; the big ones carry the growth factor
    S = Scene([m]); V = []; K = []
    def free(p, R): return pre(p[None])[0] < -R - .022 and cut(p[None])[0] < R * .5 and GY(p[None])[0] > R + .016
    mi = [(A3(.13, .62, 0) - CN * (cut(A3(.13, .62, 0)[None])[0] + .03), norm(A3(1, .12, 0)))]
    def room(p, R): c, d = mi[0]; q = p - c; return np.linalg.norm(q - np.clip(q @ d, -.2, .2) * d) > .112 + R and all(np.linalg.norm(p - v[:3]) > (R + v[3]) * .98 for v in V)
    for x, z in pts:
        x2, z2 = x + .028, z + .028; p = A3(x2, yg(x2, z2) + .042, z2)
        if len(V) < 34 and free(p, .02) and room(p, .021): V.append(np.array([*p, .0205])); K.append(0)
    for _ in range(30):
        for _ in range(400):
            p = A3(*(r.normal(size=3) * [.24, .20, .18] + [-.04, .34, -.03]))
            if sum(K) < 9 and free(p, .036) and room(p, .038): V.append(np.array([*p, .037])); K.append(1); break
    for _ in range(26000):
        if len(V) >= 330: break
        p = A3(*(r.normal(size=3) * [.21, .17, .17] + [-.05, .20, -.02]))
        if free(p, .02) and room(p, .0205): V.append(np.array([*p, .0205 * r.uniform(.94, 1.06)])); K.append(0)
    V = np.array(V, F); K = np.array(K); d = V[:, :3]; ao = np.array([np.clip(np.mean(np.linalg.norm(d[np.argsort(np.linalg.norm(d - p, axis=1))[1:14]] - p, axis=1)) / .085, .3, 1) * (.45 + .55 * smoothstep(-.22, .02, cut(p[None])[0])) for p in d]); say('vesicles', len(V), 'big', K.sum())
    # ---- the lamps: CDK5 under the thorn's skin and in it
    L = []; 
    while len(L) < 46:
        p = A3(*((r.random(3) * 2 - 1) * [.36, .26, .30] + [0, -.27, -.04])); s = post(p[None])[0]
        if -.09 < s < -.022 and cut(p[None])[0] < -.01: L.append(p)
    L = np.array(L, F); more = dict(ves=np.concatenate([V, ao[:, None].astype(F), K[:, None].astype(F)], 1).ravel(), tips=np.concatenate([tips, warp(tips).astype(F)], 1).ravel(), lamps=np.concatenate([L, warp(L).astype(F)], 1).ravel()); write('synapse', m, ex, more)

# ------------------------------------------------------------- the growth cone --
def cone():
    """Made lying flat: u forward (+x), v across, w towards the viewer; the scene tilts it."""
    n1, n2 = Noise(13), Noise(14); r = rng(21); T = .017; lay = np.array([[1, 0, 0], [0, .80, .60], [0, -.60, .80]]).T   # u,v,w -> x,y,z
    # the fingers: root angle on the palm's edge, length now, length when turned, length when the rails let go
    FN = []; 
    for i, a in enumerate(np.linspace(-112, 112, 17)): a = a + r.uniform(-4, 4); w = np.cos(np.radians(a) * .62); L = (.34 + .52 * w) * r.uniform(.75, 1.2); low = smoothstep(25, -30, np.array([a]))[0]; FN.append((np.radians(a), L, L * lerp(1.12, .20, low), L * lerp(1.0, .5, low), r.uniform(-.35, .35), r.uniform(-.25, .25)))
    edge = lambda a: np.stack([.18 + .40 * np.cos(a) - .10 * np.sin(a) ** 2, .47 * np.sin(a), 0 * a], -1)
    def finger(k, s): a, L0, L1, L2, bend, lift = FN[k]; L = (L0, L1, L2)[s]; e = edge(np.array(a)); t = np.linspace(-.28, 1, 15); d = np.array([np.cos(a * .82), np.sin(a * .82), 0]); q = np.array([-d[1], d[0], 0]); return np.array([e + d * L * x + q * bend * L * max(x, 0) ** 2 + np.array([0, 0, 1]) * (.03 - .04 * max(x, 0) + lift * L * max(x, 0) ** 2) for x in t]).astype(F)
    F0 = [finger(k, 0) for k in range(len(FN))]
    def palm(P):
        u, v, w = P.T; a = np.arctan2(v / .47, (u - .18) / .40); R = np.sqrt(((u - .18) / .42) ** 2 + (v / .47) ** 2); sc = 1 + .0 * a
        web = np.zeros(len(P), F)
        for A_ in FN: web = np.maximum(web, np.exp(-((a - A_[0]) / .10) ** 2))
        rim = R * (1.0 - .16 * web) - 1.0; th = .125 * np.sqrt(np.clip(1.06 - np.clip(R, 0, 1.06), 0, 1)) * (.55 + .75 * smoothstep(.5, -.5, u)) + .012 + .016 * web * smoothstep(.55, 1., R); d = smax(np.abs(w - .01) - th, rim * .36, F(.03)); wrist = smin(seg(P, (-.12, 0, .02), (-.62, -.02, .02), .175, .118), smin(seg(P, (-.62, -.02, .02), (-1.15, .02, -.02), .118, .108), seg(P, (-1.15, .02, -.02), (-1.9, -.06, -.12), .108, .112), F(.05)), F(.05)); d = smin(d, wrist, F(.16)); return d + .016 * n1.fbm(P, 3.2, 2) + .006 * n2(P, 11)
    def fing(P):
        o = np.full(len(P), 9., F)
        for C in F0:
            lo, hi = C.min(0) - .1, C.max(0) + .1; k = np.where(((P > lo) & (P < hi)).all(1))[0]
            if not len(k): continue
            q = P[k]; best = np.full(len(k), 9., F); m = len(C) - 1
            for i in range(m): t0, t1 = i / m, (i + 1) / m; rr = lambda t: .0165 - .0055 * t + .006 * np.exp(-((t - 1) / .06) ** 2) + .02 * np.exp(-((t - .1) / .12) ** 2); best = np.minimum(best, seg(q, C[i], C[i + 1], rr(t0), rr(t1)))
            o[k] = np.minimum(o[k], best)
        return o
    CW = lambda P: P[:, 2] - .062 - .02 * np.sin(P[:, 0] * 3)          # the roof is off above this, over the palm's middle and the wrist
    hole = lambda P: np.maximum(np.maximum(-CW(P), np.abs(P[:, 1]) - .40 + .10 * smoothstep(0, -.5, P[:, 0])), np.maximum(P[:, 0] - .42, -1.02 - P[:, 0]))
    body = lambda P: smin(palm(P), fing(P), F(.022))
    shellf = lambda P: smax(np.maximum(body(P), -(palm(P) + T)), -hole(P), F(.005))
    m = solid(shellf, [-1.92, -1.25, -.5], [1.5, 1.25, .5], .0098, 46000, e=.005); pd = palm(m.pos); mem = np.clip((pd + T / 2) / (T / 2), -1, 1); mem = np.where(fing(m.pos) < .004, 1, mem); say('the cone'); R = np.hypot((m.pos[:, 0] - .18) / .42, m.pos[:, 1] / .47)
    out = [paint(m, .55, grain(m, mix2('#8c4638', '#e8ad8c', smoothstep(-.3, .3, mem)), .12, 7), mem)]; tag = [np.zeros(len(m.pos))]; fin = [np.where(fing(m.pos) < palm(m.pos) + .01, 1, 0)]
    # the rails: a bundle along the fibre that fans out in the palm; each one's reach in the three states
    rails = []; RL = []
    for i in range(22):
        a = (i + .5) / 22 * 2 - 1; a += r.uniform(-.03, .03); y0 = .070 * np.sin(i * 2.4); z0 = .020 + .036 * np.cos(i * 2.4); reach = (.30 + .26 * (1 - a * a)) * r.uniform(.8, 1.1); C = spline(np.array([[-1.85, y0 - .06, z0 - .12], [-1.15, y0 + .02, z0 - .03], [-.62, y0 * .9 - .02, z0], [-.30, y0 + a * .06, z0], [0, a * .20, .032 + .01 * np.sin(i)], [reach, a * .40 * (1 + .1 * r.normal()), .012]]), 44); low = smoothstep(.15, -.35, np.array([a]))[0]; RL.append((C, low)); rails.append(tube(C, .0125, 6))
    for (C, low), t in zip(RL, rails): out.append(paint(t, .5, '#64b8ab'))
    # fine threads (actin) running out into the fingers
    act = []
    for k, C in enumerate(F0): 
        for j in range(3): e = C[3] ; b = np.array([.12 + .1 * r.random(), C[3][1] * (.35 + .2 * r.random()), .03], F); act.append((k, spline(np.array([b, (b + C[2]) / 2 + r.normal(size=3) * .02 * [1, 1, .3], C[3] + r.normal(size=3) * .008]), 9)))
    acts = [paint(tube(C, .0048, 4), .4, '#f6c9a6') for _, C in act]; out += acts
    # what it crawls over: the skins of the cells it crosses, and two more fibres
    def ground(P): x, y, z = P.T; h = -.20 + .11 * n1.fbm(np.stack([x, y, 0 * x], 1).astype(F), .95, 2) + .03 * n2.fbm(np.stack([x, y, 0 * x], 1).astype(F), 3.1, 2); return z - h
    lo, hi = np.array([-2.3, -1.8]), np.array([2.3, 1.8]); nx, ny = 150, 118; gx, gy = np.meshgrid(np.linspace(lo[0], hi[0], nx), np.linspace(lo[1], hi[1], ny), indexing='ij'); q = np.stack([gx.ravel(), gy.ravel()], 1); vr = rng(8); cc = (vr.random((26, 2)) * 2 - 1) * [2.5, 2.0]; dd, ii = cKDTree(cc).query(q + .10 * np.stack([n1.fbm(np.c_[q, q[:, 0] * 0].astype(F), 1.3, 2), n2.fbm(np.c_[q, q[:, 0] * 0].astype(F), 1.3, 2)], 1), k=2); gap = smoothstep(0, .30, dd[:, 1] - dd[:, 0]); z = -.40 + .20 * np.sqrt(gap) + .045 * n1.fbm(np.c_[q, q[:, 0] * 0].astype(F), 2.0, 2) + .010 * n2.fbm(np.c_[q, q[:, 0] * 0].astype(F), 9, 2); P = np.c_[q, z].astype(F); i = np.arange(nx - 1)[:, None] * ny; j = np.arange(ny - 1)[None]; k = (i + j).ravel(); I = np.concatenate([np.stack([k, k + ny, k + 1], 1), np.stack([k + 1, k + ny, k + ny + 1], 1)]); rad = np.hypot(q[:, 0] / 2.25, q[:, 1] / 1.75) + .06 * n1.fbm(np.c_[q, q[:, 0] * 0].astype(F), 1.8, 2); I = I[(rad[I] < .97).all(1)]; g = Mesh(P, I); g.normals(); g = tidy(g)
    if g.nrm[:, 2].mean() < 0: g = Mesh(g.pos, g.idx[:, ::-1]); g.normals()
    pal = [lin(h) for h in ('#565a86', '#4b5f86', '#5f5684', '#4a6880')]; _, ii = cKDTree(q).query(g.pos[:, :2]); cid = cKDTree(cc).query(g.pos[:, :2])[1]; out.append(paint(g, .35, grain(g, np.array([pal[c % 4] for c in cid]) * .8, .18, 6)))
    # the cells that put up the sign: three, lower right
    gc = []; tips = []
    for c, R_ in (((1.32, -.78, .02), .36), ((.86, -1.22, -.08), .30), ((1.78, -.40, -.10), .28)):
        nn = Noise(int(c[0] * 100)); f = lambda P, c=c, R_=R_, nn=nn: ell(P, c, (R_, R_ * .92, R_ * .8)) + .05 * nn.fbm(P, 2.2, 2) + .012 * nn(P, 9); e = np.array([R_] * 3) * 1.35; b = solid(f, np.array(c) - e, np.array(c) + e, .018, 5200, e=.008); gc.append(paint(b, .5, grain(b, np.broadcast_to(lin('#7e4f92'), (len(b.pos), 3)), .16, 6)))
        for u in sphere_points(int(150 * R_ / .36), int(c[0] * 10), .5):
            if u[2] < -.35: continue
            lo_, hi_ = .3 * R_, 1.6 * R_
            for _ in range(14): md = (lo_ + hi_) / 2; v_ = f((np.array(c) + u * md)[None].astype(F))[0]; lo_, hi_ = (md, hi_) if v_ < 0 else (lo_, md)
            tips.append(np.concatenate([np.array(c) + u * lo_, u]))
    out += gc; tips = np.array(tips, F); posts = [tube(np.stack([p[:3], p[:3] + p[3:] * .03]).astype(F), .0055, 4) for p in tips]; out.append(paint(join(posts), .5, '#d77fd0')); say('guides', len(tips))
    # ---- the other states. The turn bends everything along u from u0 on; the fingers and rails change their length first
    parts = out; off = np.cumsum([0] + [len(p.pos) for p in parts]); M = join(parts); nC = len(F0); u0, u1, TH = -.95, .30, np.radians(58)
    us = np.linspace(-2, 3, 2001); th = TH * smoothstep(u0, u1, us); cx = np.concatenate([[0], np.cumsum(np.cos((th[1:] + th[:-1]) / 2) * np.diff(us))]) - 2; cy = np.concatenate([[0], np.cumsum(np.sin((th[1:] + th[:-1]) / 2) * np.diff(us))])
    def bend(P): u = P[:, 0]; X, Y, H = np.interp(u, us, cx), np.interp(u, us, cy), np.interp(u, us, th); return np.stack([X - P[:, 1] * np.sin(H), Y + P[:, 1] * np.cos(H), P[:, 2]], 1)
    C0 = np.concatenate(F0); tr = cKDTree(C0)
    def fingers(P, s):
        """The body's corners on a finger go where the finger goes."""
        Q = P.copy(); d, i = tr.query(P); k = i // 15; best = np.zeros(len(P)); D = np.zeros((len(P), 3))
        for f_ in range(nC):
            a, b = F0[f_], finger(f_, s); fa, fb = spline(a, 90), spline(b, 90); on = np.where(k == f_)[0]
            if not len(on): continue
            dd, j = cKDTree(fa).query(P[on]); t = j / 89; w = smoothstep(.055, .024, dd) * smoothstep(.14, .30, t); D[on] = (fb[j] - fa[j]) * w[:, None]
        return Q + D
    def state(s):
        O = M.pos.astype(np.float64).copy(); O[:off[1]] = fingers(O[:off[1]], s)
        for i, (C, low) in enumerate(RL):
            a, b = off[1 + i], off[2 + i]; full = C; pull = (.62 if s == 2 else .55) * low; m_ = 44; t = np.linspace(0, 1 - pull * .42, m_); c = np.stack([np.interp(t, np.linspace(0, 1, m_), full[:, k]) for k in range(3)], 1)
            if s == 2 and low > .05: w = np.clip((t - .55) / .45, 0, 1)[:, None] * low; c = c + w * np.stack([-.02 * np.sin(t * 40 + i), .05 * np.sin(t * 26 + i * 2), .035 * np.cos(t * 31 + i)], 1)
            O[a:b] = tube(c.astype(F), .0125, 6).pos
        for j, (k, C) in enumerate(act): a = off[1 + len(RL) + j]; b = off[2 + len(RL) + j]; O[a:b] = O[a:b] + (finger(k, s)[3] - F0[k][3]) * np.linspace(0, 1, b - a)[:, None] ** 2
        if s == 1: e = off[1 + len(RL) + len(act)]; O[:e] = bend(O[:e])
        return O
    tilt = lambda P: P @ lay.T; S1, S2 = state(1), state(2); M.pos, M.nrm = tilt(M.pos).astype(F), tilt(M.nrm).astype(F)
    m, ex = states([M], [lambda q: tilt(S1), lambda q: tilt(S2)], 100, .34, .04); say(f'cone {m.tris} triangles, {len(m.pos)} corners')
    L = []
    while len(L) < 60:
        p = A3(r.uniform(-1.0, .5), r.uniform(-.36, .36), r.uniform(-.03, .05))
        if palm(p[None])[0] < -.035: L.append(p)
    L = np.array(L, F); low = smoothstep(.12, -.2, L[:, 1]); ft = np.array([f_[-1] for f_ in F0]); more = dict(lamps=np.concatenate([tilt(L), tilt(bend(L)), low[:, None]], 1).astype(F).ravel(), tips=np.concatenate([tilt(tips[:, :3] + tips[:, 3:] * .034), tilt(tips[:, 3:])], 1).astype(F).ravel()); write('cone', m, ex, more, extra={'lay': [[round(float(x), 4) for x in q] for q in lay], 'ftip': [[round(float(x), 3) for x in tilt(q[None])[0]] for q in ft]})
if __name__ == '__main__':
    o = arg('--only', '')
    if o != 'cone': synapse()
    if o != 'synapse': cone()
