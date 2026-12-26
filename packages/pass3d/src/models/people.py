"""people.py: the people of the last picture, dressed for a winter night, a candle in a paper cup in their hands. Made up from simple bodies, nobody in particular. In metres, feet at 0,
facing +z; the flame stands at FL. Each corner knows how much of its own candle's light it gets (key), what it is (room: 0 skin, 1 coat, 2 trousers, 3 hair, 4 scarf and hat, 5 cup, 6 boots, 7 wax,
8 the wheelchair), how open it lies.   usage: python people.py <out.bin>"""
import sys
import numpy as np
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import F, smin, smax, smoothstep, solid, bake, join, Scene, Noise, simplify, pack, say, Mesh
FL = np.array([0, 1.262, .305]); NZ = Noise(4)
def cap(X, a, b, r0, r1=None, sq=None):
    a, b = np.array(a, F), np.array(b, F); r1 = r0 if r1 is None else r1; d = b - a; t = np.clip(((X - a) @ d) / (d @ d), 0, 1); v = X - a - t[:, None] * d
    if sq is not None: v = v / np.array(sq, F); return (np.sqrt((v * v).sum(1)) - (r0 + (r1 - r0) * t)) * min(sq)
    return np.sqrt((v * v).sum(1)) - (r0 + (r1 - r0) * t)
def ell(X, c, r): r = np.array(r, F); v = (X - np.array(c, F)) / r; q = np.sqrt((v * v).sum(1)) + 1e-9; w = v / r; g = np.sqrt((w * w).sum(1)) + 1e-9; return q * (q - 1) / g
def torus(X, c, R, r, ax=1, sq=1.0): v = X - np.array(c, F); o = [i for i in range(3) if i != ax]; q = np.hypot(v[:, o[0]], v[:, o[1]] * sq) - R; return np.hypot(q, v[:, ax]) - r
def ring(y, ks, X): return np.interp(X[:, 1], [k[0] for k in ks], [k[y] for k in ks]).astype(F)
def body(X, ks, k=.02):   # a shape given by its half widths (y, wide, deep, forward) from the ground up
    w, d, f = ring(1, ks, X), ring(2, ks, X), ring(3, ks, X); x, z = X[:, 0] / w, (X[:, 2] - f) / d; q = (np.abs(x) ** 2.3 + np.abs(z) ** 2.3) ** (1 / 2.3); r = (q - 1) * np.minimum(w, d) * .9; e = np.maximum(ks[0][0] - X[:, 1], X[:, 1] - ks[-1][0]); return smax(r, e, k)
BOW = .15
def bow(h): c, s_ = np.cos(BOW), np.sin(BOW); y, z = h[:, 1] - 1.50, h[:, 2]; return np.stack([h[:, 0], 1.50 + y * c + z * s_, z * c - y * s_], 1).astype(F)
def person(kind):
    """the parts of one person as (distance, what it is)"""
    kid, sit = kind == 'child', kind == 'wheels'; S = .70 if kid else 1.0
    def f(X):
        X = X.astype(F) / S; x, y, z = X.T; ax = np.abs(x); A = np.stack([ax, y, z], 1); out = []; dy = -.42 if sit else 0.; Y = X - np.array([0, dy, 0], F); B = np.stack([ax, y - dy, z], 1)   # (whoever sits is the same from the hips up)
        hs = 1.20 if kid else 1.0; h = bow((Y - np.array([0, 1.49, .005], F)) / hs + np.array([0, 1.49, .005], F)); H = np.stack([np.abs(h[:, 0]), h[:, 1], h[:, 2]], 1)
        # head: skull, jaw, nose, brow, eyes set in, ears
        d = ell(h, (0, 1.625, .0), (.076, .098, .094)); d = smin(d, ell(h, (0, 1.560, .030), (.053, .055, .062)), .035); d = smin(d, cap(h, (0, 1.618, .088), (0, 1.590, .108), .008, .0125), .012); d = smax(d, -ell(H, (.031, 1.617, .100), (.017, .010, .014)), .014); d = smin(d, ell(H, (.030, 1.616, .080), (.0125, .0105, .0125)), .004); d = smin(d, cap(H, (.012, 1.634, .093), (.046, 1.632, .078), .0075), .012); d = smin(d, cap(H, (0, 1.560, .0935), (.017, 1.560, .087), .0052), .006); d = smax(d, -(np.hypot(h[:, 1] - 1.5605, h[:, 2] - .098) - .0022), .004)
        d = smin(d, ell(H, (.078, 1.600, -.004), (.010, .028, .018)), .006); d = smin(d, cap(Y, (0, 1.40, -.005), (0, 1.54, .0), .050), .02) * hs ** .5; head = d
        fd = .0055 * NZ.fbm(X, 9, 2) + .0022 * NZ.fbm(X, 26, 2)   # (cloth: folds)
        # hands round the cup
        w = 0; hd = smin(ell(B, (.036, 1.135, .300), (.021, .047, .032)), cap(B, (.040, 1.165, .325), (.012, 1.172, .338), .0105), .012)
        for q in (0, 1, 2): hd = smin(hd, cap(B, (.041, 1.150 - .021 * q, .318), (.010, 1.152 - .021 * q, .340), .0100), .006)
        out += [(head, 0), (hd, 0)]
        # hair or what is on the head
        if kind == 'short': g = smax(ell(h, (0, 1.640, -.012), (.088, .100, .103)), -(.036 + .92 * (h[:, 1] - 1.655) - .55 * (h[:, 2] - .055) * 0 + 0 * x) * 0 - ell(h, (0, 1.578, .085), (.082, .092, .085)), .012); g = np.maximum(g, 1.555 - h[:, 1]); out += [(g + .004 * NZ.fbm(X * np.array([1, .35, 1], F), 60, 2), 3)]
        if kind in ('long', 'wheels'): g = smin(ell(h, (0, 1.636, -.014), (.092, .104, .107)), cap(h, (0, 1.60, -.050), (0, 1.40, -.075), .083, .070, (1.12, 1, .75)), .04); g = smax(g, -ell(h, (0, 1.575, .090), (.071, .100, .088)), .012); th = np.arctan2(h[:, 0], -h[:, 2]); out += [(g + .0035 * np.sin(th * 34 + 3 * NZ.fbm(X, 8, 1)), 3)]
        if kind == 'hat': g = smax(ell(h, (0, 1.652, -.008), (.094, .112, .108)), 1.637 - h[:, 1] - .10 * (h[:, 2] - .0), .010); g = smin(g, torus(h, (0, 1.648, -.004), .087, .0175, 1, .90) , .006); g = smin(g, ell(h, (0, 1.785, -.012), (.034, .032, .034)) + .004 * NZ.fbm(X, 60, 1), .006); th = np.arctan2(h[:, 0], h[:, 2]); out += [(g + .0022 * np.sin(th * 40), 4), (smax(ell(h, (0, 1.61, -.03), (.086, .09, .09)), h[:, 2] - .02, .01), 3)]
        if kid: g = smax(ell(h, (0, 1.625, -.018), (.108, .128, .122)), -ell(h, (0, 1.600, .110), (.074, .095, .090)), .016); g = smin(g, torus(h, (0, 1.605, .062), .080, .017, 2, .82), .010); out += [(g, 1)]
        # the scarf
        s = np.minimum(torus(Y, (0, 1.462, .008), .074, .032, 1, .92), torus(Y, (0, 1.430, .014), .083, .030, 1, .92)); s = smin(s, cap(Y, (.045, 1.43, .100), (.062, 1.20, .150), .034, .030, (1, 1, .42)), .02); s = s + .0010 * np.sin((y - dy) * 150 + 4 * x / .1) + fd * .5
        if not kid or True: out += [(s, 4)]
        # the coat
        hem = {'short': .56, 'long': .36, 'hat': .80, 'child': .70, 'wheels': .86}[kind]; fl = {'short': .235, 'long': .275, 'hat': .200, 'child': .250, 'wheels': .20}[kind]
        ks = [(hem, fl, fl * .80, .0), (hem + .10, fl * .97, fl * .77, .0), (.98, .185, .142, .0), (1.10, .180, .138, .0), (1.27, .196, .140, .0), (1.37, .190, .118, -.006), (1.43, .115, .085, -.005), (1.47, .070, .066, .0)] if hem < .9 else None
        th = np.arctan2(Y[:, 0], Y[:, 2]); c = body(Y, ks, .025); low = smoothstep(1.02, hem, y - dy); c = c + .011 * low * np.sin(th * 8 + 2.5 * NZ.fbm(X * np.array([1, .3, 1], F), 5, 2)) + fd
        c = smin(c, cap(B, (.0, 1.375, -.004), (.168, 1.372, -.004), .064), .04); arm = smin(cap(B, (.188, 1.360, .0), (.236, 1.115, .055), .066, .056), cap(B, (.236, 1.115, .055), (.070, 1.118, .262), .056, .043), .02) + 1.6 * fd; c = smin(c, arm, .018); c = smin(c, cap(B, (.082, 1.116, .247), (.066, 1.120, .270), .0475, .0475), .004)
        c = smax(c, -np.maximum(np.maximum(ax - .0022, -(z - .05)), -(np.abs(y - dy - .95) - .50) * 0 - (1.0)) * 1.0 - .0, .004) if False else c + .0030 * np.exp(-(x / .004) ** 2) * (z > 0) * (y - dy < 1.36); c = smin(c, torus(Y, (0, 1.452, .0), .082, .020, 1, .86), .012); out += [(c, 1)]
        if not sit:   # legs, boots
            l = cap(A, (.088, .80, .0), (.092, .10, -.005), .083, .058) + 1.2 * fd; out += [(l, 2)]; b = smin(cap(A, (.093, .20, -.012), (.093, .06, -.012), .064, .058), cap(A, (.093, .050, .0), (.100, .042, .105), .050, .045), .03); b = smax(b, .004 - y, .006); out += [(b, 6)]
        else:
            l = smin(cap(A, (.095, .545, .02), (.105, .560, .400), .085, .066), cap(A, (.105, .555, .405), (.105, .17, .470), .062, .052), .03) + 1.2 * fd; bl = smax(cap(A, (.075, .600, .02), (.085, .612, .400), .10, .085, (1.25, .7, 1)), -(y - .50), .02); out += [(l, 2), (smin(bl, cap(A, (.095, .60, .40), (.10, .33, .455), .085, .078), .04) + .8 * fd, 4)]; b = smin(cap(A, (.105, .19, .465), (.105, .13, .465), .056), cap(A, (.105, .115, .475), (.110, .105, .575), .048, .043), .03); out += [(b, 6)]
            wh = np.minimum(torus(A, (.305, .305, -.045), .285, .017, 0), torus(A, (.335, .305, -.045), .255, .008, 0)); wh = np.minimum(wh, np.maximum(np.abs(np.abs((np.arctan2(z + .045, y - .305) * 12 / 6.28318) % 1 - .5) * np.hypot(z + .045, y - .305) * .52) - .0035, np.maximum(np.abs(ax - .305) - .0035, np.hypot(z + .045, y - .305) - .285))); wh = np.minimum(wh, cap(A, (.20, .305, -.045), (.335, .305, -.045), .022)); wh = np.minimum(wh, torus(A, (.235, .085, .42), .062, .020, 0)); fr = np.minimum(cap(A, (.225, .44, -.20), (.225, .46, .28), .013), cap(A, (.225, .44, -.20), (.225, .98, -.265), .013)); fr = np.minimum(fr, np.minimum(cap(A, (.225, .46, .28), (.215, .10, .47), .013), cap(A, (.225, .98, -.265), (.225, .985, -.36), .017))); fr = np.minimum(fr, np.minimum(cap(A, (.225, .70, -.225), (.232, .70, .15), .014), cap(A, (.232, .70, .15), (.225, .46, .16), .012))); fr = np.minimum(fr, cap(A, (.215, .10, .47), (.06, .075, .56), .020)); seat = np.maximum(np.abs(y - .455) - .02, np.maximum(ax - .225, np.abs(z - .04) - .24)); back = np.maximum(np.abs(z + .215 + .12 * (y - .6)) - .012, np.maximum(ax - .222, np.abs(y - .70) - .24)); out += [(np.minimum(np.minimum(wh, fr), np.minimum(seat, back)), 8)]
        # the candle in its paper cup
        r = np.hypot(x, z - .305); yy = y - dy; cup = np.maximum(np.abs(r - (.030 + .020 * np.clip((yy - 1.105) / .095, 0, 1))) - .0022, np.abs(yy - 1.152) - .050); cup = np.minimum(cup, np.maximum(r - .030, np.abs(yy - 1.105) - .003)); wax = smax(r - .0115, np.abs(yy - 1.165) - .072, .004); out += [(cup, 5), (wax, 7)]; return [(d * S, w) for d, w in out]
    f.S = S; f.flame = (FL + np.array([0, -.42 if sit else 0, 0])) * S; return f
def lathe(prof, seg, c):
    """a turned thing: (radius, height) from the outside round to the inside"""
    P = np.array(prof, F); a = np.arange(seg) * 2 * np.pi / seg; pos = np.stack([P[:, None, 0] * np.sin(a) + c[0], np.broadcast_to(P[:, None, 1], (len(P), seg)), P[:, None, 0] * np.cos(a) + c[2]], -1).reshape(-1, 3); i = np.arange(len(P) - 1)[:, None] * seg; j = np.arange(seg)[None]; k = (j + 1) % seg
    q = np.stack([i + j, i + k, i + seg + j, i + k, i + seg + k, i + seg + j], -1).reshape(-1, 3); return Mesh(pos, q)
def close(kind, q_=1.0):
    """one person for the close look: every part its own fine mesh, so that a cup has a clean rim and a face has eyes, lids and lips. (field, what it is, lo, hi, step, triangles)"""
    p = person(kind); S, kid, sit = p.S, kind == 'child', kind == 'wheels'; dy = -.42 if sit else 0.; hs = 1.20 if kid else 1.0; O = np.array([0, 1.49, .005], F)
    def hd(X): X = X.astype(F) / S; Y = X - np.array([0, dy, 0], F); h = bow((Y - O) / hs + O); return X, Y, h, np.stack([np.abs(h[:, 0]), h[:, 1], h[:, 2]], 1)
    EY = (.0305, 1.6140, .0770)
    def head0(h, H):
        d = ell(h, (0, 1.634, -.006), (.0745, .0925, .0935)); d = smin(d, ell(h, (0, 1.580, .030), (.0585, .070, .062)), .030); d = smin(d, cap(H, (.046, 1.562, .004), (.012, 1.524, .066), .017), .028); d = smin(d, ell(h, (0, 1.517, .068), (.019, .014, .0155)), .020)
        d = smin(d, ell(H, (.043, 1.589, .062), (.018, .017, .019)), .020); d = smin(d, cap(H, (.010, 1.6335, .0865), (.045, 1.632, .0685), .0075), .014); d = smax(d, -ell(H, (.0315, 1.6145, .1000), (.0175, .0115, .0165)), .011)
        d = smin(d, cap(h, (0, 1.626, .0880), (0, 1.590, .1055), .0058, .0082), .009); d = smin(d, ell(h, (0, 1.5855, .1080), (.0098, .0090, .0098)), .006); d = smin(d, ell(H, (.0108, 1.5815, .0975), (.0068, .0062, .0090)), .004); d = smax(d, -ell(H, (.0060, 1.5760, .1030), (.0034, .0030, .0050)), .002)
        # the lids, a skin over the ball of the eye, open like an almond
        t = np.clip((H[:, 0] - EY[0]) / .0142, -1, 1); op = .0041 * (1 - t * t) ** .8; mid = EY[1] + .0010 + .0012 * t; ball = np.linalg.norm(h * [0, 1, 1] + H * [1, 0, 0] - np.array(EY, F), axis=1); lid = smax(ball - .01395, op - np.abs(h[:, 1] - mid), .0012); d = smin(d, lid, .0035)
        # the lips
        d = smin(d, cap(H, (0, 1.5612, .0885), (.0240, 1.5600, .0765), .0040, .0015), .0035); d = smin(d, cap(H, (0, 1.5530, .0880), (.0200, 1.5572, .0775), .0048, .0018), .0035); d = smax(d, -(np.hypot(h[:, 1] - 1.5572 - 6. * H[:, 0] ** 2, (h[:, 2] - .0945 + 26. * H[:, 0] ** 2) * .5) - .0010), .0016)
        e = smax(ell(H, (.0765, 1.600, -.006), (.0085, .0290, .0170)), -ell(H, (.0850, 1.603, -.001), (.0062, .0190, .0100)), .004); return smin(d, e, .005)
    def head(X): _, Y, h, H = hd(X); return smin(head0(h, H), cap(Y, (0, 1.40, -.005), (0, 1.54, .0), .048), .02) * hs * S
    def eyes(X): _, Y, h, H = hd(X); return (np.linalg.norm(H - np.array(EY, F), axis=1) - .0128) * hs * S
    def brows(X): _, Y, h, H = hd(X); t = (H[:, 0] - .0125) / .034; return np.maximum(np.maximum(head0(h, H) - .0016 - .0006 * NZ.fbm(X, 300, 1), np.abs(h[:, 1] - 1.6368 - .0030 * np.sin(np.clip(t, 0, 1) * 2.9) - .0024 * np.clip(1 - t, 0, 1.2) ** 1.4) - .0027 * (1 - .62 * np.clip(t, 0, 1))), np.abs(H[:, 0] - .0295) - .0170) * hs * S
    def line(H, ks): return np.interp(np.arctan2(H[:, 0], H[:, 2]), [k[0] for k in ks], [k[1] for k in ks])
    def tuft(h, H, up, ks, amp=.0030): a = np.arctan2(h[:, 0], h[:, 2]); n = NZ.fbm(np.stack([np.sin(a) * .09, h[:, 1] * .16 + .02 * h[:, 2], np.cos(a) * .09], 1).astype(F), 150, 2) + .8 * NZ.fbm(np.stack([np.sin(a) * .09, h[:, 1] * .25, np.cos(a) * .09], 1).astype(F), 45, 1); return smax(head0(h, H) - up - amp * n, line(H, ks) + .005 * n - h[:, 1], .004)
    def short(X): _, Y, h, H = hd(X); return tuft(h, H, .0070 + .013 * smoothstep(1.62, 1.72, h[:, 1]), [(0, 1.671), (.35, 1.676), (.75, 1.668), (1.02, 1.640), (1.22, 1.604), (1.34, 1.606), (1.46, 1.636), (1.80, 1.622), (2.15, 1.556), (3.15, 1.536)], .0042) * hs * S
    def fringe(X): _, Y, h, H = hd(X); return tuft(h, H, .0085, [(0, 1.655), (.5, 1.650), (.9, 1.62), (1.1, 1.56), (3.15, 1.54)], .0040) * hs * S
    def long(X):
        _, Y, h, H = hd(X); a = np.arctan2(h[:, 0], -h[:, 2]); n = np.sin(a * 46 + 5 * NZ.fbm(X * np.array([1, .4, 1], F), 9, 2)); g = smin(ell(h, (0, 1.636, -.014), (.0905, .1035, .107)), cap(h, (0, 1.60, -.050), (0, 1.40, -.075), .083, .070, (1.12, 1, .75)), .04); g = smax(g, -ell(h, (0, 1.573, .092), (.0690, .100, .088)), .010)
        return (g + .0020 * n + .0016 * NZ.fbm(X * np.array([1, .2, 1], F), 90, 2) + .0045 * np.exp(-((h[:, 0] - .022) / .0035) ** 2) * (h[:, 1] > 1.66)) * hs * S
    def hands(X):
        X = X.astype(F) / S; B = np.stack([np.abs(X[:, 0]), X[:, 1] - dy, X[:, 2]], 1); d = smin(ell(B, (.0545, 1.138, .280), (.0150, .0400, .0260)), cap(B, (.050, 1.125, .262), (.062, 1.120, .240), .024), .015)
        for q in range(4): y = 1.1655 - .0190 * q; r0 = .0088 - .0005 * (q == 3); rr = .0320 + .0195 * np.clip((y - 1.105) / .095, 0, 1) + r0; a = [(rr * np.cos(t), y + .001 * q, .305 + rr * np.sin(t)) for t in (-.25, .42, 1.02 + .05 * (q % 2), 1.36 - .05 * (q % 2))]; f = np.min([cap(B, a[i], a[i + 1], r0 * (1.02 - .04 * i), r0 * (.98 - .06 * i)) for i in range(3)], 0); d = smin(d, f, .0035)
        return smin(d, np.minimum(cap(B, (.0500, 1.146, .259), (.0440, 1.172, .2520), .0118, .0100), cap(B, (.0440, 1.172, .2520), (.0330, 1.194, .2570), .0100, .0082)), .005) * S
    q0 = p(np.zeros((1, 3), F)); W = [w for _, w in q0]; hood, coat = (W.index(1), len(W) - 1 - W[::-1].index(1)); pick = lambda i: (lambda X: p(X)[i][0].astype(F))
    def cloth(X):
        q = p(X); X = X.astype(F) / S; c = np.maximum(q[coat][0] / S, .004 + .034 * smoothstep(1.385, 1.425, X[:, 1] - dy) - q[sc][0] / S); x, y, z = X[:, 0], X[:, 1] - dy, X[:, 2]; fr = z > .02;   # (the coat gives way to the scarf) c = c - .0035 * smoothstep(.0, .0035, x) * smoothstep(.20, .10, x) * fr * (y < 1.38)
        if not sit: fl = np.maximum(np.maximum(np.abs(np.abs(x) - .118) - .052, np.abs(y - .945 - .14 * (np.abs(x) - .118)) - .0165), -z); c = np.minimum(c, smax(c - .0050, fl, .003))
        return c * S
    def buttons(X): w = p(X); c = np.maximum(w[coat][0], .016 * S - w[sc][0]) / S; X = X.astype(F) / S; y = X[:, 1] - dy; q = np.min([np.hypot(X[:, 0] - .020, y - k) for k in (1.335, 1.225, 1.010, .905, .800)[:3 if sit else 5]], 0); return np.maximum(np.maximum(c - .0085 + 60. * np.maximum(q - .0065, 0) ** 2, q - .0108), -X[:, 2]) * S
    L = [(head, 0, (-.12, 1.38, -.14), (.12, 1.78, .16), .0026, 5200), (eyes, 9, (-.055, 1.58, .03), (.055, 1.65, .12), .0016, 700), (brows, 3, (-.06, 1.60, .02), (.06, 1.68, .13), .0013, 420), (hands, 0, (-.10, 1.06, .20), (.10, 1.24, .38), .0023, 2600)]
    if kind == 'short': L += [(short, 3, (-.13, 1.48, -.16), (.13, 1.80, .16), .0026, 3400)]
    if kind in ('long', 'wheels'): L += [(long, 3, (-.14, 1.28, -.20), (.14, 1.80, .13), .0030, 4200)]
    if kid: L += [(fringe, 3, (-.13, 1.48, -.16), (.13, 1.84, .18), .0030, 1600), (pick(hood), 1, (-.18, 1.42, -.20), (.18, 1.90, .16), .0040, 2400)]
    if kind == 'hat': i = W.index(4); L += [(pick(i), 4, (-.15, 1.56, -.17), (.15, 1.88, .17), .0028, 3400), (pick(i + 1), 3, (-.12, 1.48, -.18), (.12, 1.74, .06), .0040, 700)]
    sc = [i for i, w in enumerate(W) if w == 4][-2 if sit else -1]; L += [(pick(sc), 4, (-.17, 1.12, -.15), (.17, 1.54, .22), .0032, 3400), (cloth, 1, (-.36, .30, -.32), (.36, 1.52, .36), .0056, 7600), (buttons, 6, (-.01, .76, .02), (.05, 1.36, .30), .0018, 900)]
    for i in range(coat + 1, len(W)):
        if W[i] in (2, 4, 6, 8): L += [(pick(i), W[i], (-.42, .41 if sit else -.01, -.42), (.42, 1.6, .66), .0060 if W[i] != 8 else .0056, {2: 1500, 4: 1900, 6: 900, 8: 5200}[W[i]])]
    def low(v): return tuple(np.array([v[0], v[1] + dy, v[2]]) * S)
    ms = []; every = lambda X: np.stack([d for d, _ in p(X)], 1); T = lambda m, w: m.set(room=np.full(len(m.pos), w, F))
    for f, w, lo, hi, h, n in L: m = solid(f, low(lo), low(hi), h * S * (1 if q_ == 1 else 1.35), int(n * q_), e=h * .8 * S, project=2, least=30); ms.append(T(m, w))
    c = (0, 0, .305); k = lambda P: [(r, y + dy) for r, y in P]
    cup = lathe(k([(.0, 1.1010), (.0290, 1.1010), (.0302, 1.1020), (.0400, 1.1510), (.0504, 1.2010), (.0514, 1.2030), (.0510, 1.2046), (.0498, 1.2036), (.0490, 1.2005), (.0390, 1.1510), (.0290, 1.1060), (0, 1.1055)]), 44 if q_ == 1 else 20, c); wax = lathe(k([(.0116, 1.1060), (.0114, 1.1700), (.0113, 1.2310), (.0106, 1.2345), (.0085, 1.2355), (.0055, 1.2335), (.0012, 1.2325), (.0011, 1.2450), (0, 1.2456)]), 22 if q_ == 1 else 9, c)
    for m, w in ((cup, 5), (wax, 7)): m.pos = m.pos * F(S); ms.append(T(m, w))
    return join(ms), p
def finish(m, p, kind):
    """the colours and the candle's light of the close look"""
    W = m.at['room'].astype(int); S = p.S; dy = -.42 if kind == 'wheels' else 0.; hs = 1.20 if kind == 'child' else 1.0; n = 1 + .06 * NZ.fbm(m.pos, 14, 3) + .05 * NZ.fbm(m.pos, 90, 2); base = np.ones((len(W), 3), F) * .5 * n[:, None]; O = np.array([0, 1.49, .005], F); h = bow((m.pos / S - np.array([0, dy, 0], F) - O) / hs + O); ax = np.abs(h[:, 0]); y, z = h[:, 1], h[:, 2]; face = (W == 0) & (y > 1.49)
    red = .55 * np.exp(-(((ax - .043) / .016) ** 2 + ((y - 1.586) / .014) ** 2)) + .5 * np.exp(-((h[:, 0] / .013) ** 2 + ((y - 1.586) / .010) ** 2)) * (z > .095) + .5 * (ax > .078); up = 1.5572 + 6 * ax ** 2; lip = smoothstep(.0265, .0215, ax) * smoothstep(1.5665, 1.5645, y + 60 * np.maximum(ax - .004, 0) ** 2 * .3) * smoothstep(1.5465, 1.5490, y - 8 * ax ** 2) * (z > .070); seam = lip * np.exp(-((y - up) / .0010) ** 2); lash = np.exp(-(((ax - .0305) / .0135) ** 6)) * np.exp(-((y - 1.6195 + 14 * (ax - .0305) ** 2) / .0011) ** 2) * (z > .078)
    base[face] *= (1 - .42 * np.clip(red, 0, 1)[:, None] * np.array([.0, .75, .75], F))[face]; base[face] *= (1 - lip[:, None] * np.array([.12, .52, .46], F))[face]; base[face] *= (1 - np.clip(.55 * seam + .80 * lash, 0, .9))[face][:, None]
    e = W == 9; c = np.array([.0305, 1.6140, .0770], F); v = np.stack([ax, y, z], 1) - c; v /= np.linalg.norm(v, axis=1)[:, None] + 1e-9; g = np.array([-.03, -.05, 1.0], F); g /= np.linalg.norm(g); a = np.arccos(np.clip(v @ g, -1, 1)); iris = smoothstep(.50, .44, a); pup = smoothstep(.22, .17, a); col = np.array([.38, .355, .34], F) * (1 - iris)[:, None] + np.array([.105, .058, .036], F) * (iris * (1 - pup))[:, None] + .02 * pup[:, None]; base[e] = col[e]; b_ = (W == 3) & (ax < .05) & (y < 1.66) & (z > .055) & (kind in ('short', 'long', 'hat', 'wheels', 'child')) & (y > 1.625); base[b_] *= .62
    m.set(col=np.clip(base, 0, 1), room=W.astype(F), gloss=np.where(W == 0, .5, np.where(W >= 8, .8, .2)), thin=np.where(W == 5, 1., np.where(W == 7, .8, .0))); s = Scene([m]); bake(m, s, (-.5, .75, .4), rays=128, reach=.30, thick=.02)
    fl = p.flame; O = m.pos + m.nrm * 1.2e-3 * S; I = np.zeros(len(W), F); r = np.random.default_rng(3); K = 40
    for i in range(K):   # (the flame itself, and what the cup, the hands and the coat throw back: a soft light from all round it)
        q = i % 5 > 2; c = fl + (r.normal(size=3) * .007 if not q else r.normal(size=3) * np.array([.055, .050, .035]) + np.array([0, .035, .03])) * S; L = c - m.pos; d = np.linalg.norm(L, axis=1); u = L / d[:, None]; nl = np.clip((m.nrm * u).sum(1) * .86 + .14, 0, 1); ds = s.e.run(O.astype(F), u.astype(F), query='DISTANCE'); I += (1.1 if not q else .85) * nl / np.maximum(d / S, .05) ** 2 * (ds > d - .012 * S)
    m.set(key=np.sqrt(np.clip(I / K / 60, 0, 1))); say(f'   {kind}: {m.tris} triangles close'); return m
def make(kind, tris, few, far):
    p = person(kind); fld = lambda X: np.min([d for d, _ in p(X)], 0).astype(F); lim = (-.42, -.01, -.42), (.42, 1.86 * p.S + .02, .66)
    def paint(m):
        q = p(m.pos); D = np.stack([d for d, _ in q], 1); W = np.array([w for _, w in q])[np.argmin(D, 1)]; n = 1 + .10 * NZ.fbm(m.pos, 14, 3) + .07 * NZ.fbm(m.pos, 70, 2); base = np.ones((len(W), 3), F) * .5
        y = m.pos[:, 1] / p.S - (-.42 if kind == 'wheels' else 0); h = m.pos / p.S; face = (W == 0) & (y > 1.5); red = np.exp(-(((np.abs(h[:, 0]) - .040) / .018) ** 2 + ((y - 1.588) / .016) ** 2)) + np.exp(-((h[:, 0] / .014) ** 2 + ((y - 1.590) / .012) ** 2)) * (h[:, 2] > .09); lip = np.exp(-((h[:, 0] / .020) ** 4 + ((y - 1.560) / .0065) ** 2)) * (h[:, 2] > .07); eye = np.exp(-(((np.abs(h[:, 0]) - .030) / .0085) ** 4 + ((y - 1.6165) / .0052) ** 4)) * (h[:, 2] > .07); brow = np.exp(-(((np.abs(h[:, 0]) - .030) / .017) ** 4 + ((y - 1.636) / .0042) ** 2)) * (h[:, 2] > .06)
        if kind != 'child': pass
        base = base * n[:, None]; base[face] *= (1 - np.clip(.30 * red + .35 * lip, 0, .6)[:, None] * np.array([.1, 1, .9], F))[face]; base[face] *= (1 - np.clip(.90 * eye + .62 * brow, 0, .93))[face][:, None]; m.set(col=np.clip(base, 0, 1), room=W.astype(F), gloss=np.where(W == 0, .5, np.where(W == 8, .8, .2)), thin=np.where(W == 5, 1., np.where(W == 7, .8, .0)))
        s = Scene([m]); bake(m, s, (-.5, .75, .4), rays=72, reach=.30, thick=.02); fl = p.flame; O = m.pos + m.nrm * 1.5e-3; I = np.zeros(len(W), F); r = np.random.default_rng(3)
        for _ in range(12): c = fl + r.normal(size=3) * .006 * p.S; L = c - m.pos; d = np.linalg.norm(L, axis=1); u = L / d[:, None]; nl = np.clip((m.nrm * u).sum(1) * .88 + .12, 0, 1); ds = s.e.run(O.astype(F), u.astype(F), query='DISTANCE'); I += nl / np.maximum(d / p.S, .05) ** 2 * (ds > d - .012)
        I /= 12; m.set(key=np.sqrt(np.clip(I / 60, 0, 1))); return m
    B = paint(solid(fld, lim[0], lim[1], .012 * p.S, few, e=.010, project=1, least=30)); C = paint(solid(fld, lim[0], lim[1], .020 * p.S, far, e=.02, project=1, least=30)); m, _ = close(kind); n, _ = close(kind, .31); return finish(m, p, kind), finish(n, p, kind), B, C, p.flame
KINDS = ['short', 'long', 'hat', 'child', 'wheels']
if __name__ == '__main__':
    ms, fl = {}, []
    for i, k in enumerate(KINDS): z, a, b, c, q = make(k, 9000 if k != 'wheels' else 11000, 1100 if k != 'wheels' else 1700, 170 if k != 'wheels' else 300); ms[f'{k}0'], ms[f'{k}1'], ms[f'{k}2'], ms[f'{k}3'] = z, a, b, c; fl.append(q.round(4).tolist())
    pack(sys.argv[1], ms, extra={'kinds': KINDS, 'flames': fl}, frame=1.9)
