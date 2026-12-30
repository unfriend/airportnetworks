"""The nucleus of the nose's cell cut across, and what lies about its gate (data/ns_nuc.bin; sets/ns_nuc.js): five plates one inside the other, their middle the gate the way ends at. The same nucleus as the liver's (lv_nuc.py:
what is measured, what is ours), its own spools grown, an egg 6.3 by 8.3 um as the drawn cell has it (ns_cell.py, NUC). Outside it the drawn cell itself goes on, out of ns_cut.bin; near the gate what a cell holds there is drawn
finer: rough reticulum round the wall, power stations, free ribosomes, threads of keratin (after sections of airway cells: looked at, not copied).
  python ns_nuc.py grow | paint <k ..> | try <k ..> | pack
Frame: micrometres, 0 the gate's middle, y out of the cut, the picture's up is -z (the cell's skin lies 12.86 um up)."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lv_light as L; L.WIDE[:] = [19.6, 8., 3.2, 1.2, .4]; L.LAST = 4; L.FLAT = .5     # (seen from the front, a mass's side would be drawn out into needles: the net stands half as high as the light on it says)
from lv_light import *
import lv_nuc as NU
EGG = (3.15, 4.14); RB = float(np.sqrt(EGG[0] * EGG[1])); NU.BALL = np.array([0., -.45, float(np.sqrt(RB ** 2 - .45 ** 2))]); NU.RB = RB; NU.R0 = R0 = NU.BALL[2]; NU.N0 = N0 = NU.BALL[[0, 2]]; NU.SQ = np.array(EGG) / R0; NU.POCKET = False; NU.SPOOLS = 'ns_spools.npz'; NU.OWN = True; NU.DNA_ = '#e2a98f'; NU.PALE = 0.; NU.MIX_ = .30
NU.NL = [(-.75, -.3, 4.15, .92), (1.25, -.2, 2.3, .5)]; NU.LO = np.array([N0[0] - R0 - .05, -.36, N0[1] - R0 - .05]); NU.NV = (int((2 * R0 + .1) / NU.VX), 46, int((2 * R0 + .1) / NU.VX)); NU.HUE = np.array([[1.02, 0., .02], [.10, .86, .02], [.24, .02, .74]], F) * 1.25
HOME = WORK + '/ns'; os.makedirs(HOME, exist_ok=True); L.WORK = HOME     # (its plates are kept beside the liver's, by themselves)
AT = (1.3, -12.86)      # (the gate in the drawn cut's frame)
def drawn():
    """the drawn cell's picture about it: colour as it is lit there, a point 16 nm"""
    z = gzip.decompress(open(data_file(__file__, 'ns_cut'), 'rb').read()); n = struct.unpack('<I', z[4:8])[0]; h = json.loads(z[8:8 + n]); m = {q['k']: q for q in h['meta']['plates']}
    def one(k): o, l, _ = h['images'][f'c{k}']; a = np.asarray(Image.open(io.BytesIO(z[8 + n + o:8 + n + o + l])).convert('RGB')).astype(float) / 255; return a * a * 1.55, m[k]
    A, B = one(13), one(8)
    def f(x, z_):
        o = []
        for a, q in (A, B): s = a.shape[0] / q['w']; u, v = (x + AT[0] - q['x'] + q['w'] / 2) * s - .5, (q['y'] + q['w'] / 2 - (AT[1] - z_)) * s - .5; o.append((np.stack([ndimage.map_coordinates(a[..., c], [v, u], order=1, mode='nearest') for c in range(3)], -1), np.minimum(np.minimum(u, a.shape[1] - 1 - u), np.minimum(v, a.shape[0] - 1 - v)) / s))
        w = smoothstep(0., .8, o[0][1])[..., None]; return (o[0][0] * w + o[1][0] * (1 - w)).astype(F)
    return f
N1, N2 = Noise(201), Noise(202)
CELL_ = None
def cell_(x, z):
    """how far inside our own cell (um): its borders are the drawn picture's dark lines"""
    global CELL_
    if CELL_ is None:
        n = 980; g = (np.arange(n) + .5) * .02 - n * .01; X, Z = np.meshgrid(g, g); c = drawn()(X, Z).mean(-1); ours = np.hypot(X / EGG[0], (Z - EGG[1]) / EGG[1]) < 1.02; lab, m = ndimage.label(ndimage.binary_closing(c < .15, iterations=2) & ~ours); long = np.array([0] + [(q[0].stop - q[0].start) > 130 for q in ndimage.find_objects(lab)]); D = long[lab] > 0; e = []
        for s in (-1, 1): q = np.where(D & (s * X > .3) & ~ours, s * X, 99.); b = np.min(q, 1); ok = b < 50; b = np.interp(g, g[ok], b[ok]); e.append(ndimage.gaussian_filter1d(ndimage.median_filter(b, 25), 5))
        CELL_ = np.minimum(X + e[0][:, None], e[1][:, None] - X)
    return ndimage.map_coordinates(CELL_, [(z + 9.8) / .02 - .5, (x + 9.8) / .02 - .5], order=1, mode='nearest').astype(F)
WALL_, LUM, RIBO, CYT = [C_(h) for h in ('#e8b2a4', '#7a3a40', '#5e2a3c', '#b8735e')]
def line(p, D, w, h, alb, wet, col, up, k=1.):
    m = smoothstep(w + .35 * p.um, w - .35 * p.um, D) * k; return h * (1 - m) + np.maximum(h, up) * m, mixc(alb, np.broadcast_to(col, alb.shape), m), wet
MITO = [(-1.36, -.98, .52, .15, 1.42), (1.12, -1.50, .60, .16, 1.70), (-.62, -2.05, .55, .15, 1.50)]     # (x, z, half its length, its girth, its lean: along the cell, as the drawn ones lie)
def outside(p, r, a, ground):
    """what lies about the wall near the gate"""
    P = p.P(0.); cyt = ground; g = N1.fbm(P / .30, 1, 3); alb = cyt * (.95 + .5 * g[..., None]); h = .012 * g - .02; wet = np.full(h.shape, .45, F); rr = rng(77)
    # threads of keratin: in loose cords, up and round the nucleus
    Q = P.copy(); Q[..., 0] += .22 * N2(P / 1.1); s = np.abs(N1(np.stack([Q[..., 0] / .070, 0 * r + 3, Q[..., 2] / 2.2], -1).astype(F))); m = smoothstep(.02, .30, N2(np.stack([Q[..., 0] / .55, 0 * r + 9, Q[..., 2] / 2.6], -1).astype(F))) * smoothstep(.30, .50, r); k = smoothstep(.055, .02, s) * m * .8; h = h + .010 * k; alb = mixc(alb, np.broadcast_to(C_('#e3ab8d'), alb.shape), k * .75)
    # the reticulum: flat bags round the wall, open where a gate is, each two membranes with a dark room between, set with ribosomes
    X, Z, own = [], [], []; near = lambda v: smoothstep(1.7, 1.1, np.hypot(p.x, p.z + .3))
    for i, (r0, sh) in enumerate(((.17, 1.), (.31, 9.), (.45, 17.), (.62, 25.))):
        w = .030 * N1(np.stack([a * R0 / .5, 0 * r + sh, 0 * r], -1).astype(F)) + .012 * N2(np.stack([a * R0 / .16, 0 * r + sh, 0 * r], -1).astype(F)); m = N2(np.stack([a * R0 / .62, 0 * r + sh, 0 * r + 5], -1).astype(F)) + .16 - .06 * i; hw = .026 * smoothstep(0., .16, m); d = np.abs(r - r0 - w); on = hw > .006; lum = smoothstep(.5 * p.um, -.5 * p.um, d - hw) * on; h = h * (1 - lum) - .045 * lum; alb = mixc(alb, np.broadcast_to(LUM, alb.shape), lum); h, alb, wet = line(p, np.abs(d - hw), .0042, h, alb, wet, WALL_, .022, on * 1.)
        # (its ribosomes: on both faces, 30 to 45 nm apart)
        t = np.cumsum(rr.uniform(.026, .046, 660)) - 11.3; t = t[t < 11.3]; an = -np.pi / 2 + t / R0; for_ = np.stack([an * R0 / .5, 0 * an + sh, 0 * an], -1).astype(F); w1 = .030 * N1(for_) + .012 * N2(np.stack([an * R0 / .16, 0 * an + sh, 0 * an], -1).astype(F)); m1 = N2(np.stack([an * R0 / .62, 0 * an + sh, 0 * an + 5], -1).astype(F)) + .16 - .06 * i; h1 = .026 * smoothstep(0., .16, m1)
        for side in (-1, 1): k = (h1 > .012) & (rr.random(len(t)) < .86); ro = (r0 + w1 + side * (h1 + .013))[k]; X.append(polar(an[k], ro))
    # (and on the wall's own outer face, but for the gates)
    t = np.cumsum(rr.uniform(.028, .060, 560)) - 11.3; t = t[t < 11.3]; an = -np.pi / 2 + t / R0; k = np.min(np.abs(np.angle(np.exp(1j * (an[:, None] - NU.cutgates()[None])))), 1) * R0 > .085; X.append(polar(an[k], np.full(k.sum(), .058)))
    # power stations
    for x, z, l, w, q in MITO:
        c, s = np.cos(q), np.sin(q); u, v = (p.x - x) * c + (p.z - z) * s, -(p.x - x) * s + (p.z - z) * c; v = v - .10 * w * np.sin(u / l * 2.6); d = np.hypot(np.maximum(np.abs(u) - l + w, 0), v) - w * (1 + .05 * N1(np.stack([u / .2, 0 * u + x, v / .2], -1).astype(F)))
        inn = smoothstep(p.um, -p.um, d); body = np.broadcast_to(C_('#8f4526'), alb.shape) * (.95 + .3 * N2(P / .05)[..., None]); h = h * (1 - inn) + inn * (.050 * np.sqrt(np.clip(-d / w, 0, 1)) - .012); alb = mixc(alb, body, inn); f = np.abs(np.sin(u / .046 * 1.571 + 1.6 * N1(np.stack([u / .5, 0 * u + 7 + x, v / .16], -1).astype(F)))); side = np.sign(N2(np.stack([np.round(u / .13), 0 * u + x, 0 * u], -1).astype(F))); k = smoothstep(.34, .12, f) * smoothstep(-.022, -.034, d) * smoothstep(-.35, -.05, v / w * side + .55); h = h + .012 * k; alb = mixc(alb, np.broadcast_to(C_('#e3ae7c'), alb.shape), k * .9)
        for o in (.0, .020): h, alb, wet = line(p, np.abs(d + o), .0050, h, alb, wet, C_('#e8b894'), .035, inn if o else smoothstep(.02, .0, d))
    # free ribosomes, in little chains and rosettes
    G = np.stack([rr.uniform(-5.6, 5.6, 34000), rr.uniform(-3.2, 10.6, 34000)], 1); G = G[np.hypot(G[:, 0] / (EGG[0] + 2.4), (G[:, 1] - EGG[1]) / (EGG[1] + 2.9)) < 1]; G = G[N2(np.stack([G[:, 0] / .4, 0 * G[:, 0], G[:, 1] / .4], -1).astype(F)) > -.25]; q = rr.integers(1, 7, len(G)); C = np.repeat(G, q, 0); an = rr.uniform(0, 6.28, len(C)); C = C + np.stack([np.cos(an), np.sin(an)], 1) * .034; fr = C[free(C)]; X.append(np.c_[fr[:, 0], np.full(len(fr), -.012), fr[:, 1]])
    X = np.concatenate(X); H, I = balls(p, X, .0125, np.arange(len(X))); b = (H > h) & (H > -8); h = np.where(b, H, h); alb = np.where(b[..., None], RIBO * (.9 + .5 * NU.hash1(np.maximum(I, 0))[..., None]), alb); return h.astype(F), alb.astype(F), wet
def polar(an, r): e = np.stack([np.cos(an) * EGG[0], np.sin(an) * EGG[1]], 1); n = np.stack([np.cos(an) / EGG[0], np.sin(an) / EGG[1]], 1); n = n / np.linalg.norm(n, axis=1, keepdims=True); w = NU.NW(np.stack([np.cos(an) * 1.7, np.sin(an) * 1.7, an * 0 + 4], -1).astype(F)) * .035 + .012 * NU.NW(np.stack([np.cos(an) * 9, np.sin(an) * 9, an * 0 + 9], -1).astype(F)); q = e + n * (r + w)[:, None]; return np.c_[q[:, 0], np.full(len(q), .010), q[:, 1] + EGG[1] * N0[1] / R0]
def free(C):
    """not in the nucleus nor in a power station"""
    e = np.hypot(C[:, 0] / EGG[0], (C[:, 1] - EGG[1]) / EGG[1]) > 1.03; k = e.copy()
    for x, z, l, w, q in MITO: c, s = np.cos(q), np.sin(q); u, v = (C[:, 0] - x) * c + (C[:, 1] - z) * s, -(C[:, 0] - x) * s + (C[:, 1] - z) * c; k &= np.hypot(np.maximum(np.abs(u) - l + w, 0), v) > w + .02
    return k
def pore():
    """the gate itself, measured: every amino acid of the human one (7R5J, Mosalaganti and others 2022; CC0) as a place, nm, y out of the nucleus, and whose chain it is"""
    import gemmi; st = gemmi.read_structure(os.environ['NPC'] + '/7R5J.cif.gz'); A, I = [], []
    for i, ch in enumerate(st[0]):
        q = np.array([[*r.find_atom('CA', '*').pos] for r in ch if r.find_atom('CA', '*')])
        if not len(q): continue
        r = np.hypot(q[:, 0] - 993.6, q[:, 1] - 993.6)
        if r.mean() > 640 and len(q) > 1500: continue     # (the one within the double wall)
        A.append(np.c_[q[:, 0] - 993.6, q[:, 2] - 978, -(q[:, 1] - 993.6)] / 10); I.append(np.full(len(q), i))
    A, I = np.concatenate(A), np.concatenate(I); say('one eighth', A.shape, 'chains', I.max() + 1, A.min(0).round(1), A.max(0).round(1)); O, J = [], []
    for k in range(8): a = (k + .5) * np.pi / 4; c, s = np.cos(a), np.sin(a); O.append(A @ np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]).T); J.append(I + 1000 * k)
    np.savez(f'{HOME}/pore.npz', x=np.concatenate(O).astype(F), i=np.concatenate(J).astype(np.int32))
def strand(P, r, n=60): t = np.linspace(0, 1, len(P)); u = np.linspace(0, 1, n); q = np.stack([ndimage.gaussian_filter1d(np.interp(u, t, P[:, c]), n / len(P) * .6, mode='nearest') for c in range(3)], 1); return q, np.broadcast_to(r(u), (n,))
def gates(p, h, alb, wet, r):
    """every gate the cut goes through; how far each place is from the next one's middle, too. Under the wall's inner face, between them, the thin mesh of threads that holds it"""
    at = np.full(h.shape, 9., F); an = NU.cutgates()
    if p.um < .0045:
        rr = rng(31); t = rr.uniform(-3.4, 3.4, 5200); b = -np.pi / 2 + t / R0; k = np.min(np.abs(np.angle(np.exp(1j * (b[:, None] - an[None])))), 1) * R0 > .062; b = b[k]; q = polar(b, -.006 - .016 * rr.random(len(b)) ** 1.5); d = rr.uniform(0, 6.28, len(b)); X = np.concatenate([q + np.c_[np.cos(d), 0 * d, .55 * np.sin(d)] * e for e in np.linspace(-.016, .016, 9)]); X[:, 1] = .006 * np.repeat(rr.random(len(b))[None], 9, 0).ravel(); H, J = balls(p, X, max(.0021, .8 * p.um), np.arange(len(X))); b_ = H > h; h = np.where(b_, H, h); alb = np.where(b_[..., None], C_('#a06a80'), alb); wet = np.where(b_, .3, wet)
    for i, a in enumerate(an):
        c = polar(np.array([a]), .023)[0]; n = np.array([np.cos(a) / EGG[0], np.sin(a) / EGG[1]]); n /= np.linalg.norm(n)
        if max(abs(c[0]), abs(c[2])) < p.w / 2 + .1: say('gate', np.round(c[[0, 2]], 4).tolist()); h, alb, wet = gate(p, h, alb, wet, c[[0, 2]], n, i); at = np.minimum(at, np.hypot(p.x - c[0], p.z - c[2]))
    return h, alb, wet, at
def gate(p, h, alb, wet, c0, n0, seed):
    """a gate cut through its middle: the half behind the cut, down into its way through. c0: its middle (x, z), um; n0: which way is out of the nucleus"""
    if p.w > 9: return h, alb, wet
    z = np.load(f'{HOME}/pore.npz'); X, I = z['x'], z['i']; a = seed * .31; X = X @ np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]], F); k = X[:, 2] < .2; X, I = X[k], I[k]; rr = rng(5 + seed); mn = lambda r: np.maximum(r, .9 * p.um * 1000)
    # (the way through: dark, and what is behind it out of the picture)
    ux, uz = p.x - c0[0], p.z - c0[1]; x, y = (-n0[1] * ux + n0[0] * uz) * 1000, (n0[0] * ux + n0[1] * uz) * 1000; rad = np.interp(np.abs(y), [0, 9, 15, 17.5, 19], [47, 48, 51.5, 56, 64]); hole = smoothstep(1.5, -1.5, np.maximum(np.abs(x) - rad, np.abs(y) - 19)); deep = -.001 * np.sqrt(np.maximum(rad ** 2 - x * x, 0)); h = h * (1 - hole) + deep * hole; alb = mixc(alb, np.broadcast_to(C_('#4a2030'), alb.shape), hole)
    # drawn, not measured: the loose threads in it, eight arms outside, the basket within
    L, R, C = [], [], []; put = lambda q, r, c: (L.append(q), R.append(r), C.append(np.broadcast_to(c, (len(q), 3))))
    for i in range(46):
        a = rr.uniform(np.pi, 2 * np.pi); y0 = rr.uniform(-22, 22); q = np.cumsum(np.r_[[[44 * np.cos(a), y0, 44 * np.sin(a)]], rr.normal(0, 5.5, (11, 3)) + np.array([-3.2 * np.cos(a), -.1 * y0 / 11, -3.2 * np.sin(a)])], 0); q[:, 2] = np.minimum(q[:, 2], -7.); put(*strand(q, lambda u: .5 + 0 * u, 170), C_('#c98a86'))
    for i in range(8):
        a = i * np.pi / 4 + .30; e = np.array([np.cos(a), 0, np.sin(a)]); s_ = np.array([-e[2], 0, e[0]])
        if e[2] > .05: continue
        l, lean, side = rr.uniform(34, 50), rr.uniform(-.6, .3), rr.uniform(-.5, .5); t = np.linspace(0, 1, 9)[:, None]; q = e * 46 + [0, 30, 0] + t * l * [0, .92, 0] + t ** 1.7 * l * (e * lean + s_ * side) + np.cumsum(rr.normal(0, 1.5, (9, 3)), 0); q[:, 2] = np.minimum(q[:, 2], -1); put(*strand(q, lambda u: 2.5 - 1.0 * u + .7 * np.sin(u * 21 + i), 130), C_('#efc9a2'))
        q = np.array([e * 47 + [0, -29, 0], e * 49 + [0, -42, 0], e * 44 + [0, -60, 0], e * 34 + [0, -78, 0], e * 25 + [0, -90, 0]]) + np.cumsum(rr.normal(0, .9, (5, 3)), 0); q[:, 2] = np.minimum(q[:, 2], -1); put(*strand(q, lambda u: 2.4 + .6 * np.sin(u * 17) - .4 * u, 130), C_('#e2a9a0'))
    a = np.linspace(np.pi, 2 * np.pi, 120); put(np.c_[24.5 * np.cos(a), -91 + .8 * np.sin(5 * a), 24.5 * np.sin(a)], 2.4 + .5 * np.sin(16 * a), C_('#e2a9a0'))
    j = NU.hash1(I * 7 + 3); j2 = NU.hash1(I * 13 + 11); y0 = X[:, 1]; mid = np.exp(-(y0 / 13.) ** 2)[:, None]; low = smoothstep(-12, -22, y0)[:, None]; c = C_('#f2d3a4') * (1 - mid) * (1 - low) + C_('#e79a86') * mid + C_('#dfaebb') * low * (1 - mid); c = c * (.70 + .55 * j[:, None]) * (1 + .22 * (j2[:, None] - .5) * np.array([1, 0, -1.2]))
    P = np.concatenate([X] + L); r = np.concatenate([np.full(len(X), .50)] + R); c = np.concatenate([c] + C); Y = np.c_[-n0[1] * P[:, 0] + n0[0] * P[:, 1] + c0[0] * 1000, P[:, 2], n0[0] * P[:, 0] + n0[1] * P[:, 1] + c0[1] * 1000] * .001; H, J = balls(p, Y, mn(r) * .001, np.arange(len(Y))); H = np.where(H > -8, np.minimum(H, .002), H); b = H > np.where(hole > .5, h, -.30) ; b &= H > -.2
    far = np.clip(np.exp(H / .060), .25, 1)[..., None]; h = np.where(b, np.maximum(H, -.055), h); alb = np.where(b[..., None], c[np.maximum(J, 0)] * far, alb); return h.astype(F), alb.astype(F), np.where(b, .35, wet)
def draw(k):
    # (t: where what we draw takes the drawn cell's place: all round our nucleus, as far as our cell goes, and over it the farthest)
    p = Plate(WIDE[k]); h, alb, wet, s = NU.nucleus(p); r, a, _ = NU.ring(p); c13 = drawn()(p.x, p.z); g13 = np.stack([ndimage.gaussian_filter(c13[..., c], .45 / p.um if .45 / p.um < 60 else 60) for c in range(3)], -1) / np.array([2.35, 2.2, 2.1], F); hO, aO, wO = outside(p, r, a, np.clip(g13, .02, .9).astype(F)); up = smoothstep(-.1, .85, -np.sin(a)); t = smoothstep(1.75 + .7 * up, .75 + .65 * up, r + .45 * N1(p.P(0.) / .7)) * smoothstep(.05, .22, cell_(p.x, p.z)); near = smoothstep(.30, .16, r + .05 * N2(p.P(0.) / .3)); p.h = (h * s + (hO * t - .02 * (1 - t)) * (1 - s)).astype(F); p.alb = (alb * s[..., None] + (aO * t[..., None] + g13 * (1 - t[..., None])) * (1 - s[..., None])).astype(F); p.wet = wet * s + (1 - s) * wO; p.h, p.alb, p.wet, at = gates(p, p.h, p.alb, p.wet, r); s = np.maximum(s, smoothstep(.13, .10, at)); light(p, .05 if k < 2 else .02, .25, bleed=.006)
    low = ndimage.gaussian_filter(p.c.mean(-1), 40); own = np.maximum(s, t)[..., None]; rim_ = smoothstep(.0, .22, r)[..., None] * (1 - s[..., None]); p.c = p.c * own + c13 * (1 - own) * (.72 + .28 * smoothstep(.02, .30, r))[..., None]; return p
Q = {0: (58, 48, 1024), 1: (54, 46, 1024), 2: (54, 46, 1024), 3: (54, 46, 1024), 4: (56, 48, 1024)}
def written():
    im, arr, meta = packed(range(5), Q)
    for m in meta: m['tilt'] = 0     # (this cut stands upright, as the drawn cell does)
    film(data_file(__file__, 'ns_nuc'), arrays=arr, images=im, meta={'net': L.NET, 'plates': meta})
def main(a):
    if a[0] == 'grow': NU.grow()
    if a[0] == 'try': [show(draw(int(k)), f'n{k}') or say('drawn', k) for k in a[1:]]
    if a[0] == 'paint':
        for k in a[1:]: p = draw(int(k)); keep(p, int(k)); show(p, f'n{k}'); say('painted', k, WIDE[int(k)])
    if a[0] == 'pore': pore()
    if a[0] == 'cell': g = (np.arange(980) + .5) * .02 - 9.8; X, Z = np.meshgrid(g, g); Image.fromarray((np.clip(cell_(X, Z) / 2, 0, 1) * 200 + 55 * (cell_(X, Z) > 0)).astype(np.uint8)).save(HOME + '/cell.png')
    if a[0] == 'pack': written()
if __name__ == '__main__': main(sys.argv[1:])
