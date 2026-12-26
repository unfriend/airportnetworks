"""A cut through the wall of the bowel (gut.py), painted cell by cell: what blue dye (haematoxylin) and pink dye (eosin) each place would take, how high it
stands, and which district it belongs to. Nothing here is a slide of a person: every cell is put there by rule, in space, and a cut shows those it meets.
python paint.py <out folder> [px per mm]: pictures to look at.
"""
import sys
import numba
import numpy as np
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import say, smoothstep, lerp, lin, F
import gut as G
from gut import nz, nz2, DOM

@numba.njit(cache=True, fastmath=True, inline='always')
def _h(i, j, k, s):
    n = (i * 374761393 + j * 668265263 + k * 2147483647 + s * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return (n ^ (n >> 16)) & 0xffffffff
@numba.njit(cache=True, fastmath=True, parallel=True)
def worley(X, seed, jit):
    """the nearest seed of a jittered lattice of ones: how far, how much farther the next, the way to it, and a number of its own"""
    n = len(X); D = np.empty(n, np.float32); E = np.empty(n, np.float32); V = np.empty((n, 3), np.float32); R = np.empty(n, np.float32)
    for a in numba.prange(n):
        x, y, z = X[a, 0], X[a, 1], X[a, 2]; i0, j0, k0 = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); b1 = b2 = 1e9; bx = by = bz = 0.; br = 0
        for i in range(i0 - 1, i0 + 2):
            for j in range(j0 - 1, j0 + 2):
                for k in range(k0 - 1, k0 + 2):
                    h = _h(i, j, k, seed); h2 = _h(j, k, i, seed + 7); dx = i + .5 + jit * ((h & 1023) / 1023. - .5) - x; dy = j + .5 + jit * (((h >> 10) & 1023) / 1023. - .5) - y; dz = k + .5 + jit * ((h2 & 1023) / 1023. - .5) - z; d = dx * dx + dy * dy + dz * dz
                    if d < b1: b2 = b1; b1 = d; bx = dx; by = dy; bz = dz; br = h2 >> 10
                    elif d < b2: b2 = d
        D[a] = np.sqrt(b1); E[a] = np.sqrt(b2) - D[a]; V[a, 0] = bx; V[a, 1] = by; V[a, 2] = bz; R[a] = (br & 65535) / 65535.
    return D, E, V, R
@numba.njit(cache=True, fastmath=True, parallel=True)
def around(A, B, S, N, gob):
    """the same on a tube unrolled: A round it (0 to 1, closed), B along it (cells), S the tube's number; N cells round. gob: how many hold mucus here (they push the others)"""
    n = len(A); D = np.empty(n, np.float32); E = np.empty(n, np.float32); V = np.empty((n, 2), np.float32); R = np.empty(n, np.float32); Q = np.empty(n, np.float32)
    for a in numba.prange(n):
        x, y = A[a] * N, B[a]; i0, j0 = int(np.floor(x)), int(np.floor(y)); b1 = b2 = 1e9; bx = by = 0.; br = 0.; bq = 0.
        for i in range(i0 - 2, i0 + 3):
            for j in range(j0 - 2, j0 + 3):
                h = _h(i % N, j, S[a], 5); h2 = _h(j, i % N, S[a], 11); dx = i + .5 + .5 * ((h & 1023) / 1023. - .5) - x; dy = j + .5 + .6 * (((h >> 10) & 1023) / 1023. - .5) - y; q = 1. if (h2 & 1023) / 1023. < gob[a] else 0.; d = np.sqrt(dx * dx + dy * dy) - .22 * q
                if d < b1: b2 = b1; b1 = d; bx = dx; by = dy; br = ((h2 >> 10) & 65535) / 65535.; bq = q
                elif d < b2: b2 = d
        D[a] = b1; E[a] = b2 - b1; V[a, 0] = bx; V[a, 1] = by; R[a] = br; Q[a] = bq
    return D, E, V, R, Q

# the wall alive: what each thing looks like fresh and lit, not dyed
HUE = {k: lin(v).astype(F) for k, v in dict(gap='#d6a08f', col1='#e8c0ae', col2='#f6dccd', fibro='#a56a68', sept='#f0cdbd', mus1='#a03431', mus2='#d2705f', mnuc='#6e1f2a', ser1='#e3ac9c', ser2='#f6dccf',
    lam1='#a83f3e', lam2='#d27868', plas='#cf7f86', lnuc='#742338', cwall='#eab1a2', blood='#8a121b', red='#dc2b2e', fol1='#c08690', fol2='#ecc0b2', fol3='#d9a0a0', fnuc='#7c4a70', fnu2='#bd8797', fat1='#eab055', fat2='#fbdf9c', fatw='#d99f52',
    ner1='#e8c68c', ner2='#f8e4bc', gang='#dba657', gnuc='#7f5428', adv='#f3d8c8', med1='#bd5548', med2='#dc8673', elas='#fdf1d8', vein='#b86a70', lymv='#e8dcc2', epi1='#d07c6d', epi2='#e8a693', edge='#b9605a', enuc='#93405a', brush='#f8d6c6', mucus='#fff0e2').items()}
LIT = np.array([.72, .625, .535], F)   # (what the lamps of the scene add: the pictures are kept that much darker)
def tone(a, b, t):
    """from colour a to colour b, a place at a time"""
    t = np.asarray(t, F)[..., None] if np.ndim(t) else F(t); return a * (1 - t) + b * t

def paint(P, px):
    """P: places (n, 3) in mm; px: a pixel's width there. Back: H, E (dye taken, about 0 to 1.2), relief (0 to 1), the district, and its colour alive (linear)"""
    P = np.ascontiguousarray(P, F); n = len(P); x, y, z = P.T; H = np.zeros(n, F); E = np.zeros(n, F); Z = np.full(n, .3, F); D = np.zeros(n, np.uint8); LV = np.zeros((n, 3), F); live = lambda k, m, c: LV.__setitem__(k, LV[k] * (1 - m[:, None]) + c * m[:, None]); sf = lambda v, w=1.: np.clip(.5 + v / (px * w), 0, 1)
    sw = G.swell(x, z); yy = y - sw * np.clip((y - G.Y_SUB) / (G.Y_MM - G.Y_SUB), 0, 1); wob = .010 * nz.fbm(P, 5., 2) + .016 * nz.fbm(P + 4, 1.9, 2)
    lay = lambda v: sf(yy + wob - v, 2.)
    # ------------------------------------------------ the submucosa: wavy bundles of collagen, few cells
    def put(m, h, e, r, d=None):   # (m: how much of it is here)
        H[:] = H * (1 - m) + h * m; E[:] = E * (1 - m) + e * m; Z[:] = Z * (1 - m) + r * m
        if d is not None: D[m > .5] = d
    k = np.where((yy > G.Y_SUB - .03) & (yy < G.Y_MM + .03))[0]
    if len(k):
        q = P[k]; w1 = np.stack([nz.fbm(q, 3.3, 2), nz.fbm(q + 9, 3.3, 2), nz.fbm(q + 17, 3.3, 2)], 1); fine = np.stack([nz2(q, 17.), nz2(q + 3, 17.), nz2(q + 5, 17.)], 1); crimp = .0075 * np.sin(P[k] @ F([46, 0, 9]) + 5 * nz.fbm(q, 2.2, 2)) * np.clip(.6 + nz2.fbm(q, 2.0, 2), 0, 1); q = q + .105 * w1 + .006 * fine; q[:, 1] += crimp; fam = nz.fbm(P[k] * F([1, 1.6, 1]), 2.6, 2); loose = np.clip(.5 + .9 * nz2.fbm(P[k], 3.1, 2), 0, 1)
        a = q @ F([[.97, .22, .1], [-.22, .97, 0], [-.1, 0, .99]]); d1, e1, v1, r1 = worley(a / F([.60, .0130, .020]), 21, .9); b = q @ F([[.15, .1, .98], [-.35, .93, 0], [-.92, -.33, .18]]); d2, e2, v2, r2 = worley(b / F([.50, .0150, .020]), 22, .9)
        one = sf(fam + .34, .3 / px); gap = lambda e, r: smoothstep(.0, .15, e - .11 * loose) * (.40 + .60 * r)
        s1, s2 = gap(e1, r1), gap(e2, r2); fib = lambda c: .5 + .5 * nz2.fbm(c, 1., 2); f1 = fib(a / F([.16, .0040, .005])); f2 = fib(b / F([.14, .0040, .005])); s = np.where(one > .5, s1, s2); f = np.where(one > .5, f1, f2); e = s * (.26 + .50 * f)
        dn, en, vn, rn = worley(np.where(one[:, None] > .5, a, b) / F([.075, .032, .032]), 23, .9); nu = sf(1 - np.sqrt((vn[:, 0] * .075 / .0085) ** 2 + (vn[:, 1] * .032 / .0016) ** 2 + (vn[:, 2] * .032 / .0030) ** 2), .0018 / px * .6 * (px / .0018) / px * 1.) if False else np.clip((1 - np.sqrt((vn[:, 0] * .075 / .0085) ** 2 + (vn[:, 1] * .032 / .0017) ** 2 + (vn[:, 2] * .032 / .0030) ** 2)) * .0017 / px + .5, 0, 1) * (rn > .25)
        m = lay(G.Y_SUB)[k] * (1 - lay(G.Y_MM)[k]); T = lambda A, v: A[k] * (1 - m) + v * m; H[k] = T(H, .02 * s + nu * .85); E[k] = T(E, e * (1 - .5 * nu)); Z[k] = T(Z, .38 + .28 * s * (.7 + .3 * f)); D[k[m > .5]] = DOM['submucosa']; live(k, m, tone(tone(HUE['gap'], tone(HUE['col1'], HUE['col2'], f), np.clip(s * 1.25, 0, 1)), HUE['fibro'], nu * .8))
    # --------------------------------------------------- muscle: round (along z) above, long (along x) below, and the thin one of the lining (along x)
    def muscle(k, al, seed, bund, m):
        if not len(k): return
        q = P[k]; c = [q[:, 0], q[:, 2]] if al == 0 else [q[:, 2], q[:, 0]]; wv = .034 * nz.fbm(np.stack([c[0] * 1.2, q[:, 1] * 3, c[1] * 3], 1), 1.6, 2); a = np.stack([c[0], q[:, 1] + wv, c[1] + .5 * wv], 1).astype(F)
        if bund: d, e, v, r = worley(a / F([1.1, bund, bund * 2.1]), seed, .9); cleft = smoothstep(.0, .045, e - .060 * np.clip(nz.fbm(a, 5., 2) - .05, 0, 1)); d3, e3, v3, r3 = worley(a / F([.5, bund * .42, bund * .5]), seed + 3, .85); cleft = cleft * (.74 + .26 * smoothstep(.0, .05, e3)); tone_ = .74 + .44 * r
        else: cleft = np.ones(len(k), F); tone_ = 1.
        d, e, v, r = worley(a / F([.095, .0066, .0066]), seed + 1, .75); cell = (.60 + .30 * r) * (.62 + .38 * smoothstep(.0, .22, e)); st = .5 + .5 * nz2(a / F([.05, .0020, .0020]), 1.); cell = cell * (.88 + .20 * st)
        nu = np.clip((1 - np.sqrt((v[:, 0] * .095 / .0115) ** 2 + (v[:, 1] * .0066 / .00205) ** 2 + (v[:, 2] * .0066 / .00205) ** 2)) * .0020 / px + .5, 0, 1) * (r > .12) * (cleft > .5)
        T = lambda A, w: A[k] * (1 - m) + w * m; H[k] = T(H, .07 * cleft + nu * .80); E[k] = T(E, cleft * cell * tone_ * (1 - .35 * nu)); Z[k] = T(Z, .34 + .36 * cleft * (.8 + .2 * smoothstep(0, .3, e))); live(k, m, tone(tone(HUE['sept'], tone(HUE['mus1'], HUE['mus2'], np.clip(cell * 1.9 - .75, 0, 1)) * (.80 + .22 * np.asarray(tone_, F) if np.ndim(tone_) == 0 else (.80 + .22 * tone_)[:, None]), cleft), HUE['mnuc'], nu * .75)); return
    for lo, hi, al, sd, bu in ((G.Y_LONG, G.Y_CIRC, 0, 41, .046), (G.Y_CIRC, G.Y_SUB, 1, 51, .070), (G.Y_MM, G.Y_MM + G.MM, 0, 61, 0)):
        m = lay(lo) * (1 - lay(hi)); k = np.where(m > .002)[0]; muscle(k, al, sd, bu, m[k]); D[k[m[k] > .5]] = DOM['muscle']
    # the seam between the two muscles
    s = np.exp(-((yy + wob - G.Y_CIRC) / .010) ** 2) * (.5 + .5 * nz(P, 11.)); E *= 1 - .55 * s; Z -= .10 * s; LV[:] = tone(LV, HUE['sept'], s * .7)
    # the serosa, below everything
    m = (1 - lay(G.Y_LONG)); f = .5 + .5 * nz2.fbm(P * F([1, 9, 1.5]), 16., 2); put(m, .03, .20 + .42 * f, .35 + .3 * f, DOM['serosa']); live(slice(None), m, tone(HUE['ser1'], HUE['ser2'], f)); d, e, v, r = worley(P / F([.018, .011, .018]), 71, .7); put(m * np.clip((1 - np.sqrt((v[:, 0] * .018 / .0050) ** 2 + (v[:, 1] * .011 / .0016) ** 2 + (v[:, 2] * .018 / .005) ** 2)) * .0016 / px + .5, 0, 1) * (yy + wob < .016), .85, .3, .6)
    # --------------------------------------------------------------- the lining between the tubes: fine fibres, many small cells, thin vessels
    li = lay(G.Y_MM + G.MM); k = np.where(li > .002)[0]
    if len(k):
        q = P[k]; f = .5 + .5 * nz2.fbm(q * F([1, .55, 1]), 62., 2); d, e, v, r = worley(q / F(.0108), 81, .85); rad = .0026 + .0011 * r; nu = np.clip((rad - d * .0108) / px + .5, 0, 1) * (r > .28); hal = np.clip((rad + .0022 - d * .0108) / px + .5, 0, 1) * (r > .70)
        h = .04 + nu * (.72 + .28 * r) + .16 * hal * (1 - nu); e_ = (.20 + .34 * f) * (1 - .5 * nu) + .22 * hal; zz = .30 + .22 * f + .2 * nu
        dc, ec, vc, rc = worley(q / F([.052, .20, .052]), 83, .8); rr = np.hypot(vc[:, 0], vc[:, 2]) * .052; ca = np.clip((.0058 - rr) / px + .5, 0, 1) * (rc > .35); wall = np.clip((.0076 - rr) / px + .5, 0, 1) * (rc > .35) - ca; dq, eq, vq, rq = worley(q / F(.0074), 85, .8); red = ca * np.clip((.0034 - dq * .0074) / px + .5, 0, 1) * (rq > .22); h = h * (1 - ca) * (1 - wall) + wall * .35; e_ = e_ * (1 - ca) + ca * .10 + 1.0 * red; zz = zz * (1 - .5 * ca)
        m = li[k]; c = tone(HUE['lam1'], HUE['lam2'], f); c = tone(c, HUE['plas'], hal * .7); c = tone(c, HUE['lnuc'], nu * .85); c = tone(c, HUE['cwall'], wall * .8); c = tone(tone(c, HUE['blood'], ca), HUE['red'], red); live(k, m, c); T = lambda A, w: A[k] * (1 - m) + w * m; H[k] = T(H, h); E[k] = T(E, e_); Z[k] = T(Z, zz); D[k[m > .5]] = DOM['lamina']; D[k[(m > .5) & (red > .5)]] = DOM['blood']
    # ------------------------------------------------------------- the follicle: small round cells, packed; a paler middle
    e0 = np.sqrt((((P - F(G.FOL)) / F(G.FR)) ** 2).sum(1)) + .13 * nz.fbm(P, 4.5, 2) + .05 * nz(P, 38.); m = np.clip((1 - e0) * .36 / (.020 + px) + .5, 0, 1) * (1 - smoothstep(-.02, .01, y - G.top(x, z) + .05)); k = np.where(m > .002)[0]
    if len(k):
        q = P[k]; d, e, v, r = worley(q / F(.0070), 91, .7); nu = np.clip(((.0027 + .0005 * r) - d * .0070) / px + .5, 0, 1) * (r > .55 * smoothstep(.82, 1.02, e0[k])); d2, e2, v2, r2 = worley(q / F(.0118), 92, .8); r_ = .0036 + .0011 * r2; n2 = np.clip((r_ - d2 * .0118) / px + .5, 0, 1); dot = np.clip((.0011 - np.sqrt(((v2 * .0118 + F([.0011, .0004, -.0008])) ** 2).sum(1))) / px + .5, 0, 1)
        ec = np.sqrt((((q - F(G.FOL) - F([.012, .02, 0])) / F(G.FR)) ** 2).sum(1)) + .035 * nz(q, 7.) + .03 * nz(q, 30.); c = smoothstep(.62, .47, ec); ring = np.exp(-((e0[k] - .62) / .10) ** 2); h = (nu * (.92 + .12 * ring)) * (1 - c) + c * (n2 * (.42 + .25 * r2) + dot * .5 + .06); e_ = .20 * (1 - c) + c * (.34 + .10 * nz(q, 40.)); M = m[k]; q_ = tone(tone(HUE['fol1'], tone(HUE['fol3'], HUE['fol2'], smoothstep(-.25, .30, (q[:, 1] - G.FOL[1]) / G.FR[1])), c), tone(HUE['fnuc'], HUE['fnu2'], c), np.clip(nu * (1 - c) * (.55 + .45 * ring) + c * (n2 * .55 + dot * .3), 0, 1)); live(k, M, q_); T = lambda A, w: A[k] * (1 - M) + w * M; H[k] = T(H, h); E[k] = T(E, e_); Z[k] = T(Z, .42 + .22 * np.maximum(nu * (1 - c), n2 * c)); D[k[M > .5]] = DOM['follicle']
    # ------------------------------------------------------------------- fat cells, knots of nerve
    for a in G.FATS:
        e = np.sqrt((((P - F(a[:3])) / F(a[3:6])) ** 2).sum(1)) + .25 * nz.fbm(P, 6., 2); k = np.where((e < 1) & (yy > G.Y_SUB + .01))[0]
        if len(k): d, eg, v, r = worley(P[k] / F(.062), 95, .8); w = np.clip((.0026 - eg * .031) / px + .5, 0, 1); H[k] = .03 * w; E[k] = .52 * w; dome = np.clip(1 - (d / .75) ** 2, 0, 1); Z[k] = .30 + .40 * dome + .1 * w; D[k] = DOM['fat']; live(k, np.ones(len(k), F), tone(tone(HUE['fat1'], HUE['fat2'], dome), HUE['fatw'], w * .7))
    for a in G.KNOT:
        b = np.abs(P - F(a[:3])); k = np.where((b[:, 0] < a[3] * 1.3) & (b[:, 1] < a[4] * 1.6) & (b[:, 2] < a[5] * 1.3))[0]
        if not len(k): continue
        q = P[k]; e = np.sqrt((((q - F(a[:3])) / F(a[3:6])) ** 2).sum(1)) + .18 * nz.fbm(q, 14., 2); m = np.clip((1 - e) * a[4] / (px * 1.5) + .5, 0, 1); d, eg, v, r = worley(q / F([.030, .024, .030]), 97, .7); L = np.sqrt((v * F([.030, .024, .030])) ** 2 @ np.ones(3, F)); big = np.clip((.0092 + .002 * r - L) / px + .5, 0, 1) * (r > .3); nu = np.clip((.0040 - L) / px + .5, 0, 1) * (r > .3); ndot = np.clip((.0013 - L) / px + .5, 0, 1) * (r > .3); dg, e3, v3, r3 = worley(q / F(.012), 98, .8); gl = np.clip((.0021 - dg * .012) / px + .5, 0, 1) * (1 - big) * (r3 > .3); wv = .5 + .5 * nz2(q * F([1, 4, 1]), 60.)
        h = .06 + .20 * big - .16 * nu + .75 * ndot + gl * .8; ee = (.24 + .16 * wv) * (1 - big) + .56 * big - .3 * nu; put_ = lambda A, w: A[k] * (1 - m) + w * m; H[k] = put_(H, h); E[k] = put_(E, ee); Z[k] = put_(Z, .5 + .15 * big); D[k[m > .5]] = DOM['nerve']; live(k, m, tone(tone(tone(HUE['ner1'], HUE['ner2'], wv), HUE['gang'], big), HUE['gnuc'], np.clip(gl * .6 + ndot, 0, 1)))
    # ------------------------------------------------------------------ the vessels: a wall, a hollow, red cells in it
    dv, iv = G.VT_.query(P, k=10, distance_upper_bound=.17, workers=-1); s = np.isfinite(dv); iv = np.where(s, iv, 0); u = np.where(s, dv / G.VR[iv], 1e9); c = u.argmin(1); iv = iv[np.arange(n), c]; k = np.where(s[np.arange(n), c])[0]
    if len(k):
        i = iv[k]; v = P[k] - G.VP[i]; t = G.VT[i]; al = (v * t).sum(1); v = v - al[:, None] * t; d = np.linalg.norm(v, axis=1); r = G.VR[i]; kd = G.VK[i]; ok = (d < r * 1.35 + .02) & (np.abs(al) < .06); k, i, v, t, d, r, kd = k[ok], i[ok], v[ok], t[ok], d[ok], r[ok], kd[ok]
        if len(k):
            q = P[k]; o = np.where(np.abs(t[:, 1:2]) < .8, F([[0, 1, 0]]), F([[1, 0, 0]])); b1 = np.cross(t, o); b1 /= np.linalg.norm(b1, axis=1)[:, None]; b2 = np.cross(t, b1); th = np.arctan2((v * b2).sum(1), (v * b1).sum(1)); sq = 1 + np.where(kd == 0, .03, .10) * np.sin(2 * th + i * .01) + .05 * nz(q, 9.); d = d / sq; wall = np.where(kd == 0, .30 * r + .006, np.where(kd == 1, .085 * r + .005, .0035)); ri = r - wall; fold = np.where(kd == 0, .05 * ri * np.sin(th * np.round(9 + r * 90)), 0); ri = ri + fold
            m = np.clip((r - d) / px + .5, 0, 1); hol = np.clip((ri - d) / px + .5, 0, 1); el = np.exp(-((d - ri - .0014) / .0016) ** 2) * (kd == 0); dn, eg, vn, rn = worley(np.stack([th * r / .019, (r - d) / .0066, (q * t).sum(1) / .019], 1).astype(F), 101, .7); nu = np.clip((1 - np.sqrt((vn[:, 0] * .019 / .0062) ** 2 + (vn[:, 1] * .0066 / .0016) ** 2 + (vn[:, 2] * .019 / .005) ** 2)) * .0016 / px + .5, 0, 1) * (rn > .25); lam = .5 + .5 * np.sin((r - d) / .0066 * 6.283)
            dr, er, vr, rr = worley(q / F(.0076), 103, .8); L = dr * .0076; red = np.clip((.0036 - L) / px + .5, 0, 1); fill = sf(np.where(kd == 0, .10, .34) - (v[:, 1] + .35 * v[:, 0] * np.sign(np.sin(i * .013))) / r * .62 + .10 * nz2(q, 26.), .09 / px); fill = np.where(kd == 2, 0, fill); red = red * fill; pla = np.where(kd == 2, .06, .10)
            h = (1 - hol) * (.06 + .80 * nu); ee = (1 - hol) * (np.where(kd == 0, .66, .50) * (.8 + .2 * lam) * (1 - .3 * nu) + .45 * el) + hol * (pla + red * (1.12 - .35 * np.exp(-(L / .0014) ** 2))); big = (r > .036); zz = (1 - hol) * (.62 + .1 * lam) + hol * np.where(big, 0, .10 + .30 * red)
            dp = np.clip((r - d) / np.maximum(wall, 1e-4), 0, 1); w_ = np.where((kd == 0)[:, None], tone(HUE['adv'], tone(HUE['med1'], HUE['med2'], lam), smoothstep(.10, .30, dp)), np.where((kd == 1)[:, None], tone(HUE['adv'], HUE['vein'], smoothstep(.15, .6, dp)), HUE['lymv'][None])); w_ = tone(tone(w_, HUE['elas'], np.clip(el, 0, 1) * .9), HUE['mnuc'], nu * .6); live(k, m, tone(w_, tone(HUE['blood'], HUE['red'], red), hol)); put_ = lambda A, w: A[k] * (1 - m) + w * m; H[k] = put_(H, h); E[k] = put_(E, ee); Z[k] = put_(Z, zz); D[k[(m > .5) & (hol > .5) & (kd != 2)]] = DOM['blood']; D[k[(m > .5) & (hol <= .5)]] = DOM['serosa']   # (its look: a rosy, fibrous wall)
    # ------------------------------------------------------------------- the tubes and the surface between them
    tp = G.top(x, z); k = np.where((yy > G.Y_MM + G.MM * .4) & (y < tp + .02))[0]
    if len(k):
        q = P[k]; X, Yq, Zq = q.T; i = CT.query(np.stack([X, Zq], 1), k=3, workers=-1)[1]; best = None
        for c in range(3):   # (the tubes lean: the nearest at this height)
            ax, az = G.axis(i[:, c], Yq); d = np.hypot(X - ax, Zq - az); u = d / G.RAD[i[:, c]]
            if best is None: best = u; j = i[:, c]; dd = d; aa = ax; zz_ = az
            else: s = u < best; best = np.where(s, u, best); j = np.where(s, i[:, c], j); dd = np.where(s, d, dd); aa = np.where(s, ax, aa); zz_ = np.where(s, az, zz_)
        R, lum = G.tube(j, Yq); bot = G.CTOP[j] - G.LONG[j]; low = np.clip(bot + R - Yq, 0, None); d = np.hypot(dd, low); ly = np.clip(bot + R * .98 - Yq, 0, None); dl = np.hypot(dd, ly * 1.0)   # (a round end)
        dep = tp[k] - Yq - G.furrow(dd) + G.HILL[j] * smoothstep(.070, .036, dd); s2 = dl - lum; s1 = dep; hh = np.clip(.5 + .5 * (s2 - s1) / G.LIP, 0, 1); air_d = s2 * (1 - hh) + s1 * hh - G.LIP * hh * (1 - hh)   # (how deep under the air, the mouths' lips rounded)
        T_E = .0325; ins = np.maximum(np.clip((R - d) / px + .5, 0, 1), np.clip((T_E - air_d) / px + .5, 0, 1)); air = np.clip(-air_d / px + .5, 0, 1); th = np.arctan2(Zq - zz_, X - aa) / 6.28318 + .5; near = smoothstep(.055, .030, dep)
        ua = np.clip(dep / G.LONG[j], 0, 1); gob = (.16 + .40 * smoothstep(.10, .35, ua) * smoothstep(1.02, .70, ua)).astype(F); w, eg, v, r, g = around(th.astype(F), (Yq / .0104).astype(F), j.astype(np.int64), 18, gob)
        # over the surface: columns that stand on it
        dsf, esf, vsf, rsf = worley(np.stack([X / .0092, np.zeros(len(k)), Zq / .0092], 1).astype(F) + F(.5), 111, .7); flat = smoothstep(.0, .35, (s2 - s1) / .03) * (dep < .05); base = np.where(flat > .5, T_E - dep, R - d); full = np.where(flat > .5, T_E, R - lum); up = np.clip(base / np.maximum(full, 1e-4), 0, 1)   # (0 at the foot of the cell, 1 at the air)
        ta = np.where(flat > .5, vsf[:, 0] * .0092, v[:, 0] / 18 * 6.283 * np.maximum(d, .012)); tb = np.where(flat > .5, vsf[:, 2] * .0092, v[:, 1] * .0104); eg = np.where(flat > .5, esf, eg); g = np.where(flat > .5, (rsf < .16) * 1., g); r = np.where(flat > .5, rsf, r); edge = smoothstep(.0, .16, eg)
        nb = .0088 + .0036 * r * (1 - g); nu = np.clip((1 - np.sqrt((ta / np.where(g > .5, .0042, .0040)) ** 2 + (tb / .0037) ** 2 + ((base - np.where(g > .5, .0052, nb)) / np.where(g > .5, .0028, .0064)) ** 2)) * .0034 / px + .5, 0, 1); chrom = .80 + .30 * nz2(q, 190.)
        gc, gh = full * .60 + .003, np.maximum(full * .40 - .003, .003); gs = .72 + .5 * r; mu = np.clip((1 - np.sqrt((ta / .0066) ** 2 + (tb / (.0060 * gs)) ** 2 + ((base - gc) / (gh * (.75 + .3 * r))) ** 2)) * .0050 / px + .5, 0, 1) * g; web = .5 + .5 * nz2(q, 130.)
        cyt = .42 + .14 * r + .12 * smoothstep(.55, .95, up) - .10 * (1 - edge) * .8; brush = np.clip((.0022 - air_d) / px + .5, 0, 1) * (1 - g); h = .11 + .10 * smoothstep(.75, 1.0, ua) + nu * chrom * .86; e_ = cyt * (1 - .45 * nu) + .22 * brush; h = h * (1 - mu) + mu * (.13 + .10 * web); e_ = e_ * (1 - mu) + mu * (.05 + .05 * web); line_ = (1 - edge) * (1 - mu) * .10; h += line_; zz = .52 + .10 * edge + .10 * nu - .16 * mu
        c = tone(HUE['epi1'], HUE['epi2'], np.clip(.25 + .5 * r + .35 * smoothstep(.4, .95, up), 0, 1)); c = tone(c, HUE['edge'], (1 - edge) * .55); c = tone(c, HUE['enuc'], nu * .80); c = tone(c, HUE['brush'], brush * .6); c = tone(c, HUE['mucus'], mu * (.80 + .15 * web)); live(k, ins, c)
        gapw = np.clip((.0020 - np.abs(d - R - .0014)) / px + .5, 0, 1) * (nz(q, 15.) > .12) * (flat < .5) * (dep > .05); H[k] *= 1 - .8 * gapw; E[k] *= 1 - .85 * gapw
        slime = air * smoothstep(-.1, .5, nz.fbm(q, 21., 2)) * (dep > .02) * .16; M = ins; T = lambda A, w_: A[k] * (1 - M) + w_ * M; H[k] = T(H, h) * (1 - air) + slime * .5; E[k] = T(E, e_) * (1 - air) + slime * .35; Z[k] = T(Z, zz) * (1 - air); D[k[M > .5]] = DOM['mucosa']; D[k[air > .5]] = DOM['air']
    ou = y > tp + .0005; H[ou] = 0; E[ou] = 0; Z[ou] = 0; D[ou] = 0
    # the district (16 and up): the wall's own layers, whatever a place itself is
    q = np.where(yy + wob > G.Y_MM, 1, np.where(yy + wob > G.Y_SUB, 2, np.where(yy + wob > G.Y_LONG, 3, 6))); q[(e0 < 1) & (D != 0)] = 4; q[D == 0] = 0; D += (16 * q).astype(np.uint8)
    grain = 1 + .10 * nz2(P, 260.); return np.clip(H * grain, 0, 1.3), np.clip(E * (1 + .07 * nz2(P + 5, 230.)), 0, 1.3), np.clip(Z, 0, 1), D, np.clip(LV * (1 + .05 * nz.fbm(P, 3., 2))[:, None], 0, 1)
from scipy.spatial import cKDTree
CT = G.CT

OD_H, OD_E = np.array([1.22, 1.62, .62]), np.array([.075, .56, .33])   # (what each dye takes from white light: a dark nucleus, a pink fibre)
def stain(H, E): c = np.exp(-(H[..., None] * OD_H + E[..., None] * OD_E * 1.35)); return (np.clip(c * np.array([.985, .975, .985]), 0, 1) * 255).astype(np.uint8)   # (as a scanner's screen shows it)

def face(o, u, v, w, h, k, rows=96):
    """a cut's picture: its corner o, its two ways u and v (mm), w by h mm, k pixels a mm: (H, E, relief, district), the first row at the top"""
    nx, ny = int(round(w * k)), int(round(h * k)); o, u, v = (np.asarray(a, float) for a in (o, u, v)); A = [np.zeros((ny, nx), F) for _ in range(3)] + [np.zeros((ny, nx), np.uint8), np.zeros((ny, nx, 3), F)]; X = (np.arange(nx) + .5) / k
    for r in range(0, ny, rows):
        Y = h - (np.arange(r, min(ny, r + rows)) + .5) / k; P = o + X[None, :, None] * u + Y[:, None, None] * v; q = paint(P.reshape(-1, 3), 1 / k)
        for a, b in zip(A, q): a[r:r + rows] = b.reshape((-1, nx) + b.shape[1:])
    return A

if __name__ == '__main__':
    from PIL import Image
    out = sys.argv[1]; k = float(sys.argv[2]) if len(sys.argv) > 2 else 400; A = face([-G.XW, 0, G.ZW], [1, 0, 0], [0, 1, 0], 2 * G.XW, G.H + .02, k); say('face'); Image.fromarray(stain(A[0], A[1])).save(out + '/face.png')
    A = face([.45, 1.45, G.ZW], [1, 0, 0], [0, 1, 0], 1.1, 1.15, 1000); Image.fromarray(stain(A[0], A[1])).save(out + '/near.png'); alive = lambda A: Image.fromarray((np.sqrt(A[4] * (.80 + .26 * A[2][..., None]).clip(0, 1) * (A[2][..., None] > .055)) * 255).astype(np.uint8)); alive(A).save(out + '/near_c.png'); A = face([-1.0, .75, G.ZW], [1, 0, 0], [0, 1, 0], 1.1, .75, 1000); Image.fromarray(stain(A[0], A[1])).save(out + '/sub.png'); alive(A).save(out + '/sub_c.png'); A = face([-.6, 0, G.ZW], [1, 0, 0], [0, 1, 0], 1.1, .75, 1000); Image.fromarray(stain(A[0], A[1])).save(out + '/mus.png'); alive(A).save(out + '/mus_c.png'); say('near')
