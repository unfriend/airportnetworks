"""The two scenes of soft living matter, sculpted as fields and cut open by one plane each, as an electron microscope shows them:
  synapse (one unit = 1 micrometre): an axon's swelling with its vesicles, the gap, the thorn (spine) on its branch, a glial cell's veil round them
  cone (one unit = about 8 micrometres): the tip of a growing nerve fibre, its rails and fingers, on the surfaces of the cells it crosses
Each has a second state on the same corners (p1): the thorn grown, the fibre turned; the cone a third (p2): its rails come loose on one side.
usage: python soft.py [--only synapse|cone] [--hi]   -> data/synapse.bin, data/cone.bin
"""
import os, sys
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data') + '/'
KEY = norm(np.array([-.52, .74, .43])); A3 = lambda *v: np.array(v, F)
def arg(k, d): return sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
HI = '--hi' in sys.argv; TR = 2.3 if HI else 1.0; HH = .82 if HI else 1.0; CT = .84 if HI else 1.; TAG = '_hi' if HI else ''   # (--hi: a computer's; without, a headset's and a phone's)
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
    pack(OUT + name + TAG + '.bin', {name: m}, more=M, extra=extra, frame=fr, ordered=True)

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
        d = smin(pre(P), post(P), F(.06)); lo = d - .030; w = .030 + .05 * smoothstep(-.1, .5, n3(P, 1.5)); veil = smax(-lo, lo - w, F(.012)); ang = np.arctan2(P[:, 2], P[:, 0]); m = .10 + .22 * n3.fbm(P, 1.7, 2) - .32 * smoothstep(-.35, -.05, P[:, 1]) * smoothstep(.85, .40, P[:, 1]) + .5 * smoothstep(-.55, -.95, P[:, 1]) + .7 * smoothstep(.55, .85, P[:, 1]) + .5 * smoothstep(.55, .9, np.abs(P[:, 0])); body = smin(smin(seg(P, (.30, -.20, -.52), (.92, -.40, -.74), .07, .15), seg(P, (.92, -.40, -.74), (2.1, -.70, -1.25), .15, .20), F(.10)), smin(seg(P, (.80, -.36, -.70), (1.35, .22, -.98), .10, .05), seg(P, (1.05, -.46, -.80), (1.55, -1.10, -.70), .10, .045), F(.05)), F(.14)); return smin(smax(veil, m, F(.05)), smax(body + .055 * n3.fbm(P, 2.3, 3), -lo, F(.02)), F(.05))
    def shell(f, nrm_sign=1): return lambda P: smax(np.abs(f(P) + T / 2) - T / 2, cut(P), F(.008))
    def mk(f, tris, c0, c1, lo, hi, h=.0095, gl=.5, g=.14): m = solid(shell(f), lo, hi, h * HH, tris * TR, e=.006); s = f(m.pos); mem = np.clip((s + T / 2) / (T / 2), -1, 1); return paint(m, lerp(.10, gl, smoothstep(-.4, .2, mem)), grain(m, mix2(c0, c1, smoothstep(-.3, .3, mem)), g, 6), mem)
    A = mk(pre, 26000, '#4a3f86', '#8f86d8', [-1.52, -.1, -.6], [1.52, 1.02, .35]); B = mk(post, 28000, '#8a3f33', '#e6a284', [-1.52, -1.62, -.55], [1.52, .05, .4]); say('two cells')
    gf = lambda P: smax(glia(P), cut(P) + .0, F(.012)); G = solid(gf, [-1.0, -1.35, -1.55], [2.2, .95, .2], .0125 * HH, 26000 * TR, e=.009); c = cut(G.pos) > -.006; G = paint(G, .30, grain(G, np.where(c[:, None], lin('#4d6f7c')[None], lin('#3d6a78')[None]), .2, 5)); out = [A, B, G]
    # the dense plates on both sides of the gap
    psd = lambda P: smax(np.abs(post(P) + .0275) - .0145 - .005 * n2(P, 26) - .003 * n1(P, 70), np.sqrt((P[:, 0] / .245) ** 2 + (P[:, 2] / .23) ** 2) * .24 - .24 + .02 * n1(P, 7), F(.008)); m = solid(lambda P: smax(psd(P), cut(P), F(.003)), [-.3, -.16, -.3], [.3, .04, .2], .006, 4200, e=.004); out.append(paint(m, .3, grain(m, np.broadcast_to(lin('#6d2136'), (len(m.pos), 3)), .3, 30)))
    r = rng(5); pts = []
    for _ in range(4000):
        x, z = (r.random(2) * 2 - 1) * [.23, .22]
        if (x / .23) ** 2 + (z / .22) ** 2 > 1 or any((x - a) ** 2 + (z - b) ** 2 < .058 ** 2 for a, b in pts): continue
        pts.append((x, z))
    yg = lambda x, z: -(.02 + .16 * (x + .02) ** 2 + .14 * z ** 2 - .02 * np.sin(x * 9)); dens = []
    for x, z in pts:
        p = A3(x, yg(x, z) + .049, z)
        if cut(p[None])[0] < -.012: b = ball(2 if HI else 1, .0125); dens.append(b.moved(np.eye(3) * [1, 1.15, 1], p - A3(0, .006, 0)))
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
        e = np.abs(d) * (L + R) + R + .02; m = solid(f, c - e, c + e, .0042, tris * (1.6 if HI else 1), e=.002, least=120); o, inn, fl, i, so = f(m.pos, True); k = smoothstep(.002, -.0006, fl) * (cut(m.pos) < -.012); om = so < i; mem = np.where(om, np.clip((o + .004) / .004, -1, 1), np.clip(inn / .0034, -1, 1)); c_ = np.where(om[:, None], lin('#cf6a45')[None], lin('#f0a878')[None]); return paint(m, .5, grain(m, lerp(c_, lin('#4c1c1c')[None], k[:, None]), .12, 12), mem)
    out += [mito((.13, .62, 0), (1, .12, 0), .20, .105, 7, 8000), mito((-.55, -1.33, 0), (1, .03, 0), .34, .10, 9, 8500)]; say('mitochondria')
    # rails along the branch, a fine scaffold (actin) in the thorn, a smooth reticulum in the branch
    rails = []; 
    for i in range(9): a = r.random() * 6.28; q = .05 + .13 * r.random(); y, z = -1.27 + q * np.sin(a) * .9, -.16 + min(q * np.cos(a), .10); C = np.array([[x, y - .035 * x * x * .5 + .012 * np.sin(x * 2 + i), z + .012 * np.cos(x * 1.7 + i)] for x in np.linspace(-1.5, 1.5, 26)], F); rails.append(tube(C, .0125, 6))
    m = join(rails); keep = cut(m.pos) < .0; m.idx = m.idx[keep[m.idx].all(1)]; out.append(paint(tidy(m), .5, '#6fb3a6'))
    # (a branched net, as Arp2/3 makes it: a filament grows out of another at about 70 degrees; a bundle runs down the neck)
    act = []; hd = lambda p: post(p[None].astype(F))[0]; ok = lambda C, m=.024: all(hd(c) < -m and cut(c[None])[0] < -.005 for c in C); RA = .0023; todo = []
    def fil(p, d, L, gen):
        q = norm(r.normal(size=3)); C = spline(np.array([p, p + d * L * .5 + q * .012, p + d * L + q * .004]), 5)
        if ok(C): act.append(tube(C, RA, 4 if HI else 3)); todo.append((C, d, gen)); return True
    want = 560 if HI else 200
    for i in range(24): fil(A3(.03 * r.normal() + .005, -.84 + .42 * r.random(), -.02 + .025 * r.normal()), norm(A3(.04 * r.normal(), 1, .04 * r.normal())), r.uniform(.12, .24), 9)
    for i in range(60): fil(A3(*(r.normal(size=3) * [.15, .10, .13] + [0, -.27, -.07])), norm(r.normal(size=3) + [0, .9, 0]), r.uniform(.07, .16), 0)
    g = 0
    while len(act) < want and g < 40000:
        g += 1; C, d, gen = todo[r.integers(len(todo))]
        if gen > 4: continue
        p = C[r.integers(1, 5)]; a = norm(np.cross(d, r.normal(size=3))); fil(p, norm(d * np.cos(1.22) + a * np.sin(1.22) + [0, .15, 0]), r.uniform(.05, .13), gen + 1)
    out.append(paint(join(act), .3, '#c98f74')); say('scaffold', len(act))
    # the receptors on the thorn's face: a small post each
    posts = []; tips = []
    for x, z in [(x, z) for x, z in ((np.array(p) * 1.12) for p in pts)]:
        p = A3(x, yg(x, z) - .014, z)
        if cut(p[None])[0] < -.008: a_ = r.random() * 3.14; u_ = A3(np.cos(a_), 0, np.sin(a_)); B_ = lambda q, w, h=1.: ball(2 if HI else 1, w).moved(np.eye(3) * [1, h, 1], p + q); posts.append(join([tube(np.array([p + u_ * s_ * .0022 + [0, -.016, 0], p + u_ * s_ * .0026 + [0, .001, 0], p + u_ * s_ * .0050 + [0, .006, 0]], F), .0021, 6 if HI else 4) for s_ in (-1, 1)] + [B_(u_ * s_ * .0056 + [0, .0075, 0], .0042, 1.25) for s_ in (-1, 1)] + [B_(u_ * s_ * .0068 + [0, .0150, 0], .0050, 1.1) for s_ in (-1, 1)])); tips.append(p + A3(0, .018, 0))   # (two arms side by side, each on its own thin leg)
    out.append(paint(join(posts), .5, '#58b7d8')); tips = np.array(tips, F)
    # ---- the thorn grown: wider about its axis, pushed down from the gap, its neck shorter
    def warp(P):
        P = np.asarray(P, np.float64); y = P[:, 1]; k = np.where(y > -.01, np.exp(-np.maximum(y, 0) / .28) * .55, smoothstep(-.80, -.40, y) * (1 - .45 * smoothstep(-.20, -.01, y))); far = np.hypot(P[:, 0], P[:, 2]); k = k * np.exp(-np.maximum(far - .42, 0) / .30); d = -np.minimum(y + .02, 0); g = np.interp(d, [0, .5, .78, 1.0, 3], [0, .69, .86, 1.0, 3]); o = P.copy(); o[:, 0] *= 1 + .36 * k; o[:, 2] = P[:, 2] + .30 * k * (P[:, 2] - .10) ; ins = np.exp(-np.maximum(far - .42, 0) / .25); o[:, 1] = np.where(y < -.02, y + (d - g) * ins, y); return o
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
def below(P, I, f):
    """The part of a surface where f < 0, its triangles cut along f = 0."""
    P = list(P); out = []; mid = {}; s = f < 0
    def cut(a, b):
        k = (min(a, b), max(a, b))
        if k not in mid: t = f[a] / (f[a] - f[b]); mid[k] = len(P); P.append(P[a] + (P[b] - P[a]) * t)
        return mid[k]
    n = s[I].sum(1); out = I[n == 3].tolist()
    for t in I[(n == 1) | (n == 2)]:
        k = next(i for i in range(3) if s[t[i]] != s[t[i - 1]] and s[t[i]] != s[t[(i + 1) % 3]]); a, b, c = t[k], t[(k + 1) % 3], t[(k + 2) % 3]; u, v = cut(a, b), cut(a, c)
        if s[a]: out.append([a, u, v])
        else: out += [[u, b, c], [u, c, v]]
    return np.array(P, F), np.array(out)
def cone():
    """Made lying flat: u forward (+x), v across, w towards the viewer; the scene tilts it."""
    n1, n2 = Noise(13), Noise(14); r = rng(21); T = .017; lay = np.array([[1, 0, 0], [0, .80, .60], [0, -.60, .80]]).T   # u,v,w -> x,y,z
    # the fingers: root angle on the palm's edge, length now, length when turned, length when the rails let go
    FN = []; 
    for i, a in enumerate(np.linspace(-114, 114, 25)): a = a + r.uniform(-2.6, 2.6); w = np.cos(np.radians(a) * .62); L = (.26 + .54 * w) * (r.uniform(.42, .7) if i % 3 == 1 else r.uniform(.8, 1.32)); low = smoothstep(25, -30, np.array([a]))[0]; FN.append((np.radians(a), L, L * lerp(1.12, .20, low), L * lerp(1.0, .5, low), r.uniform(-.38, .38), r.uniform(-.12, .30)))
    edge = lambda a: np.stack([.18 + .47 * np.cos(a) - .06 * np.sin(a) ** 2, .54 * np.sin(a), 0 * a], -1)
    def mid(u, v):
        a = np.arctan2(v / .47, (u - .18) / .40); R = np.sqrt(((u - .18) / .42) ** 2 + (v / .47) ** 2); front = smoothstep(-.95, -.35, np.cos(a) - .1); ruf = smoothstep(.55, 1.05, R) * front
        return .006 + ruf * (.030 * np.sin(a * 7.3 + 1.3) + .018 * np.sin(a * 17. + R * 4)) + .010 * ruf * np.sin(R * 26 + a * 5)
    def finger(k, s): a, L0, L1, L2, bend, lift = FN[k]; L = (L0, L1, L2)[s]; e = edge(np.array(a)); t = np.linspace(-.28, 1, 15); d = np.array([np.cos(a * .82), np.sin(a * .82), 0]); q = np.array([-d[1], d[0], 0]); C = np.array([e + d * L * x + q * bend * L * max(x, 0) ** 2 for x in t]); fr = smoothstep(.0, .22, t); C[:, 2] = mid(C[:, 0], C[:, 1]) * (1 - fr) + fr * (mid(*e[:2]) * .6 - .02 * t + lift * L * np.clip(t, 0, 1) ** 2); return C.astype(F)
    F0 = [finger(k, 0) for k in range(len(FN))]
    AF = np.array([f_[0] for f_ in FN]); HW = float(np.diff(AF).mean()) * .5; rad = lambda t: .0074 + .0072 * np.exp(-np.clip(t + .05, 0, 2) / .16) * smoothstep(-.30, .0, t) - .0045 * smoothstep(-.02, -.28, t) + .0012 * np.exp(-((t - .985) / .03) ** 2)
    def palm(P):
        """The flat hand: thick where the rails end, then a veil hardly thicker than a skin, webbed between the fingers and folded by them."""
        u, v, w = P.T; a = np.arctan2(v / .47, (u - .18) / .40); R = np.sqrt(((u - .18) / .42) ** 2 + (v / .47) ** 2)
        k = np.clip(np.abs(a[:, None] - AF[None]).min(1) / HW, 0, 1.3); front = smoothstep(-.95, -.35, np.cos(a) - .1); web = (1 - np.minimum(k, 1)) ** 2 * front; R = R / (1 + .16 * front + .02 * n1(np.stack([a * 1.5, a * 0, a * 0], 1).astype(F), 2.0))
        rib = np.exp(-(k * HW * np.maximum(R, .3) * .45 / .017) ** 2) * smoothstep(.45, .75, R) * front; ruf = smoothstep(.55, 1.05, R) * front
        w0 = w - .006 - ruf * (.030 * np.sin(a * 7.3 + 1.3) + .018 * np.sin(a * 17. + R * 4)) - .010 * ruf * np.sin(R * 26 + a * 5)
        rim = R * (1.0 - .09 * web) - 1.0; th = .118 * np.clip(1 - (R / .74) ** 2, 0, 1) ** 1.3 * (.6 + .7 * smoothstep(.5, -.5, u)) + .0135 + .0085 * rib + .004 * smoothstep(.9, 1.02, R)
        d = smax(np.abs(w0) - th, rim * .36, F(.012)); wrist = smin(seg(P, (-.12, 0, .02), (-.62, -.02, .02), .165, .112), smin(seg(P, (-.62, -.02, .02), (-1.15, .02, -.02), .112, .102), seg(P, (-1.15, .02, -.02), (-2.3, -.08, -.14), .102, .106), F(.05)), F(.05)); d = smin(d, wrist, F(.15)); return d + (.013 * n1.fbm(P, 3.2, 2) + .004 * n2(P, 11)) * smoothstep(.95, .35, R)
    def fing(P):   # (the roots only: from there on each finger is a tube of its own)
        o = np.full(len(P), 9., F)
        for C in F0:
            C = C[:8]; lo, hi = C.min(0) - .1, C.max(0) + .1; k = np.where(((P > lo) & (P < hi)).all(1))[0]
            if not len(k): continue
            q = P[k]; best = np.full(len(k), 9., F); m = 14
            for i in range(len(C) - 1): t0, t1 = -.28 + 1.28 * i / m, -.28 + 1.28 * (i + 1) / m; best = np.minimum(best, seg(q, C[i], C[i + 1], float(rad(t0)), float(rad(t1))))
            o[k] = np.minimum(o[k], best)
        return o
    CW = lambda P: P[:, 2] - .062 - .02 * np.sin(P[:, 0] * 3)          # the roof is off above this, over the palm's middle and the wrist
    hole = lambda P: np.maximum(np.maximum(-CW(P), np.abs(P[:, 1]) - .40 + .10 * smoothstep(0, -.5, P[:, 0])), np.maximum(P[:, 0] - .47 - .03 * np.sin(P[:, 1] * 23) - .02 * np.sin(P[:, 1] * 41 + 1), -1.02 - P[:, 0] - .03 * np.sin(P[:, 1] * 30)))
    body = lambda P: smin(palm(P), fing(P), F(.030)); RR = lambda P: np.hypot((P[:, 0] - .18) / .42, P[:, 1] / .47)
    shellf = lambda P: smax(np.maximum(body(P), -(palm(P) + T + .06 * smoothstep(.62, .74, RR(P)) * smoothstep(-.06, .10, P[:, 0]))), -hole(P), F(.010))
    m = solid(shellf, [-2.3, -.80, -.40], [.95, .80, .30], .0088 * HH, 46000 * (TR * CT), e=.006); pd = palm(m.pos); mem = np.clip((pd + T / 2) / (T / 2), -1, 1); mem = np.where(fing(m.pos) < .004, 1, mem); say('the cone'); R = np.hypot((m.pos[:, 0] - .18) / .42, m.pos[:, 1] / .47)
    out = [paint(m, lerp(.12, .46, smoothstep(-.4, .2, mem)), grain(m, mix2('#7a3a30', '#dc9f80', smoothstep(-.3, .3, mem)), .10, 5), mem)]; tag = [np.zeros(len(m.pos))]; fin = [np.where(fing(m.pos) < palm(m.pos) + .01, 1, 0)]
    # the rails: a bundle along the fibre that fans out in the palm; each one's reach in the three states
    rails = []; RL = []
    for i in range(30):
        a = (i + .5) / 30 * 2 - 1; a += r.uniform(-.03, .03); y0 = .070 * np.sin(i * 2.4); z0 = .020 + .036 * np.cos(i * 2.4); reach = (.17 + .25 * (1 - a * a)) * r.uniform(.8, 1.08); C = spline(np.array([[-2.25, y0 * .9 - .076, z0 * .9 - .155], [-1.7, y0 * .9 - .028, z0 * .9 - .096], [-1.15, y0 + .02, z0 - .03], [-.62, y0 * .9 - .02, z0], [-.30, y0 + a * .06, z0], [0, a * .16, .030 + .01 * np.sin(i)], [reach, a * .31 * (1 + .1 * r.normal()), .010]]), 40); low = smoothstep(.15, -.35, np.array([a]))[0]; RL.append((C, low)); rails.append(tube(C, .0088, 7 if HI else 5))
    for (C, low), t in zip(RL, rails): out.append(paint(t, .5, '#64b8ab'))
    # fine threads (actin) running out into the fingers
    act = []
    for k, C in enumerate(F0): 
        if abs(FN[k][0]) > 1.25: continue
        for j in range(4): e = C[3] ; b = np.array([.12 + .1 * r.random(), C[3][1] * (.35 + .2 * r.random()), .03], F); act.append((k, spline(np.array([b, (b + C[2]) / 2 + r.normal(size=3) * .02 * [1, 1, .3], C[3] + r.normal(size=3) * .008]), 9)))
    for _, C in act: C[:, 2] = lerp(.03, mid(C[:, 0], C[:, 1]), smoothstep(.30, .46, C[:, 0] + np.abs(C[:, 1]) * .5))
    acts = [paint(tube(C, .0034, 4), .3, '#f0c7a2') for _, C in act]; out += acts
    # the fingers beyond their roots
    NT, ST = (44, 10) if HI else (24, 6); TT = np.linspace(.02, 1, NT); ftube = lambda C: tube(spline(C, 120)[np.round((TT + .28) / 1.28 * 119).astype(int)], rad(TT), ST); tubes = [ftube(C) for C in F0]; out += [paint(t, .42, grain(t, np.broadcast_to(lin('#dc9f80'), (len(t.pos), 3)), .10, 5)) for t in tubes]
    # what it crawls over: the skins of the cells it crosses, and two more fibres
    def ground(P): x, y, z = P.T; h = -.20 + .11 * n1.fbm(np.stack([x, y, 0 * x], 1).astype(F), .95, 2) + .03 * n2.fbm(np.stack([x, y, 0 * x], 1).astype(F), 3.1, 2); return z - h
    lo, hi = np.array([-3.6, -3.2]), np.array([3.9, 3.0]); nx, ny = (216, 178) if HI else (160, 132); gx, gy = np.meshgrid(np.linspace(lo[0], hi[0], nx), np.linspace(lo[1], hi[1], ny), indexing='ij'); q = np.stack([gx.ravel(), gy.ravel()], 1); vr = rng(8); cc = (vr.random((74, 2)) * 2 - 1) * [4.0, 3.5]; dd, ii = cKDTree(cc).query(q + .10 * np.stack([n1.fbm(np.c_[q, q[:, 0] * 0].astype(F), 1.3, 2), n2.fbm(np.c_[q, q[:, 0] * 0].astype(F), 1.3, 2)], 1), k=2); gap = np.clip((dd[:, 1] - dd[:, 0]) / .34, 0, 1); z = -.41 + .20 * np.sqrt(np.clip(1 - (1 - gap) ** 2.4, 0, 1)) - .03 * np.exp(-(gap / .10) ** 2) + .045 * n1.fbm(np.c_[q, q[:, 0] * 0].astype(F), 2.0, 2) + .010 * n2.fbm(np.c_[q, q[:, 0] * 0].astype(F), 9, 2); P = np.c_[q, z].astype(F); i = np.arange(nx - 1)[:, None] * ny; j = np.arange(ny - 1)[None]; k = (i + j).ravel(); I = np.concatenate([np.stack([k, k + ny, k + 1], 1), np.stack([k + 1, k + ny, k + ny + 1], 1)]); far = np.hypot((cc[:, 0] - .15) / 2.55, (cc[:, 1] + .1) / 2.15) < 1; w_ = q + .10 * np.stack([n1.fbm(np.c_[q, q[:, 0] * 0].astype(F), 1.3, 2), n2.fbm(np.c_[q, q[:, 0] * 0].astype(F), 1.3, 2)], 1); f_ = cKDTree(cc[far]).query(w_)[0] - cKDTree(cc[~far]).query(w_)[0]   # (it ends where whole cells end: f_ is 0 along their outline, and their outer sides go down)
    z = z - .34 * np.clip(1 + f_ / .30, 0, 1) ** 2.6; P = np.c_[q, z].astype(F); n_ = len(P); P, I = below(P, I, f_ + .015); P[n_:, 2] = -.71 + .03 * n1.fbm(np.c_[P[n_:, :2], 0 * P[n_:, 0]].astype(F), 1.1, 2); g = Mesh(P, I); g.normals(); g = tidy(g)
    if g.nrm[:, 2].mean() < 0: g = Mesh(g.pos, g.idx[:, ::-1]); g.normals()
    pal = [lin(h) for h in ('#565a86', '#4b5f86', '#5f5684', '#4a6880')]; _, ii = cKDTree(q).query(g.pos[:, :2]); cid = cKDTree(cc).query(g.pos[:, :2])[1]; out.append(paint(g, .16, grain(g, np.array([pal[c % 4] for c in cid]) * .8, .18, 6)))
    # more fibres that cross the same cells, each with its swellings
    gz = cKDTree(q); top = lambda x, y: z[gz.query(np.stack([x, y], -1), k=6)[1]].mean(-1)
    for pts, rr, col in (([(-2.6, .75), (-1.3, 1.02), (.1, 1.28), (1.3, 1.22), (2.3, 1.45)], .040, '#6d7fa8'), ([(-2.3, -1.15), (-1.0, -.92), (-.1, -1.30), (.55, -1.75)], .032, '#7a6f9c'), ([(-1.5, 1.75), (-.7, 1.15), (.3, .98), (1.6, .62), (2.5, .74)], .024, '#7f8fae')):
        C = spline(np.array([(x, y, 0) for x, y in pts], float), 90 if HI else 52); C[:, 1] += .03 * np.sin(C[:, 0] * 7 + rr * 400); C[:, 2] = top(C[:, 0], C[:, 1]) + rr * .7; C[:, 2] = np.convolve(np.pad(C[:, 2], 3, 'edge'), np.ones(7) / 7, 'valid'); k = np.linspace(0, 1, len(C)); R1 = rr * (1 + .55 * np.exp(-((((k * 5 + rr * 50) % 1) - .5) / .09) ** 2)); t = tube(C.astype(F), R1.astype(F), 12 if HI else 8); out.append(paint(t, .3, grain(t, np.broadcast_to(lin(col), (len(t.pos), 3)), .12, 6)))
    # the cells that put up the sign: three, lower right, each a low body with arms that lie over its neighbours
    gc = []; tips = []; qr = rng(77)
    for (cx_, cy_), R_, turn, arms in (((1.36, -.80), .31, .3, ((2.75, .62), (1.62, .60), (.35, .72), (-.75, .50), (-2.2, .66))), ((.70, -1.36), .25, -.5, ((2.9, .60), (1.5, .44), (-.35, .56), (-1.9, .52))), ((2.02, -.16), .24, 1.1, ((2.2, .46), (.6, .60), (-.6, .52), (-2.4, .50)))):
        nn = Noise(int(cx_ * 100)); c0_ = np.array([cx_, cy_, float(top(np.array([cx_]), np.array([cy_]))[0]) + R_ * .30]); cs, sn = np.cos(turn), np.sin(turn); AR = []
        for an, ln in arms:
            tt = np.linspace(0, 1, 9); x = cx_ + np.cos(an) * ln * tt - np.sin(an) * .10 * np.sin(tt * 4 + an); y = cy_ + np.sin(an) * ln * tt + np.cos(an) * .10 * np.sin(tt * 4 + an); zz = lerp(c0_[2] - R_ * .06, top(x, y) + .016, smoothstep(0, .55, tt)); AR.append(np.stack([x, y, zz], 1))
        def f(P, c=c0_, R_=R_, nn=nn, AR=AR, cs=cs, sn=sn):
            d = P - c; e = np.stack([d[:, 0] * cs + d[:, 1] * sn, -d[:, 0] * sn + d[:, 1] * cs, d[:, 2]], 1).astype(F); o = ell(e, (0, 0, 0), (R_ * 1.18, R_ * .84, R_ * .62))
            for A_ in AR:
                for i in range(len(A_) - 1): t0, t1 = i / 8, (i + 1) / 8; o = smin(o, seg(P, A_[i], A_[i + 1], float(.012 + .085 * (1 - t0) ** 2.2 * R_ / .31), float(.012 + .085 * (1 - t1) ** 2.2 * R_ / .31)), F(.05 * (1 - t0) + .006))
            return o + .030 * nn.fbm(P, 3.0, 2) * smoothstep(-.02, -.09, o + .0) + .006 * nn(P, 12)
        al = np.concatenate(AR); lo_ = np.minimum(al.min(0), c0_ - R_ * 1.2) - .06; hi_ = np.maximum(al.max(0), c0_ + R_ * 1.2) + .06; b = solid(f, lo_, hi_, .0135 * HH, 7600 * (TR * CT), e=.006); gc.append(paint(b, .34, grain(b, np.broadcast_to(lin('#94508f'), (len(b.pos), 3)), .20, 7)))
        ok = np.where(b.nrm[:, 2] > -.1)[0]; pk = qr.choice(ok, int(130 * R_ / .31), replace=False); tips += [np.concatenate([b.pos[k_], b.nrm[k_]]) for k_ in pk]
    out += gc; tips = np.array(tips, F); say('guides', len(tips), sum(g_.tris for g_ in gc))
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
            a, b = off[1 + i], off[2 + i]; full = C; pull = (.62 if s == 2 else .55) * low; m_ = 40; t = np.linspace(0, 1 - pull * (.34 + .16 * np.sin(i * 5.1)), m_); c = np.stack([np.interp(t, np.linspace(0, 1, m_), full[:, k]) for k in range(3)], 1)
            if s == 2 and low > .05: e_ = np.clip((t / t[-1] - .70) / .30, 0, 1); q_ = i * 2.399; w = (e_ ** 1.7 * low)[:, None]; c = c + w * np.array([.0, .050 * np.cos(q_) - .012, .030 + .040 * np.sin(q_)]) - (e_ ** 4 * low * .045)[:, None] * np.array([1., 0, 0])   # (their ends spread and curl back, as an end that falls apart does)
            O[a:b] = tube(c.astype(F), .0088, 7 if HI else 5).pos
        for j, (k, C) in enumerate(act): a = off[1 + len(RL) + j]; b = off[2 + len(RL) + j]; O[a:b] = O[a:b] + (finger(k, s)[3] - F0[k][3]) * np.linspace(0, 1, b - a)[:, None] ** 2
        nt = 1 + len(RL) + len(act)
        for k in range(nC): O[off[nt + k]:off[nt + k + 1]] = ftube(finger(k, s)).pos
        if s == 1: e = off[nt + nC]; O[:e] = bend(O[:e])
        return O
    tilt = lambda P: P @ lay.T; S1, S2 = state(1), state(2); M.pos, M.nrm = tilt(M.pos).astype(F), tilt(M.nrm).astype(F)
    m, ex = states([M], [lambda q: tilt(S1), lambda q: tilt(S2)], 100, .34, .04); say(f'cone {m.tris} triangles, {len(m.pos)} corners')
    L = []
    while len(L) < 60:
        p = A3(r.uniform(-1.0, .5), r.uniform(-.36, .36), r.uniform(-.03, .05))
        if palm(p[None])[0] < -.035: L.append(p)
    L = np.array(L, F); low = smoothstep(.12, -.2, L[:, 1]); ft = np.array([f_[-1] for f_ in F0]); more = dict(lamps=np.concatenate([tilt(L), tilt(bend(L)), low[:, None]], 1).astype(F).ravel(), tips=np.concatenate([tilt(tips[:, :3] + tips[:, 3:] * .008), tilt(tips[:, 3:])], 1).astype(F).ravel()); write('cone', m, ex, more, extra={'lay': [[round(float(x), 4) for x in q] for q in lay], 'ftip': [[round(float(x), 3) for x in tilt(q[None])[0]] for q in ft]})
if __name__ == '__main__':
    o = arg('--only', '')
    if o != 'cone': synapse()
    if o != 'synapse': cone()
