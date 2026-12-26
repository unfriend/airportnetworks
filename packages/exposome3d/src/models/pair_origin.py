"""data/pair_origin.bin: where the two strangers come from. A chemist's brown bottle of the thirties, its cork drawn, its label ruled and left blank, small white tablets in it and beside it; and an ear of maize with the
pink of Fusarium graminearum on its tip (Gibberella ear rot), the mould that makes zearalenone. All of it drawn by formula: no photograph, no scan, no brand.

  <blender's python> pair_pills.py <pills.json>          (how the tablets fell: Blender's rigid bodies)
  python pair_origin.py <pills.json> [--draft]           (the kit's modules)      -> data/pair_origin.bin
Frame: the set's own axes (x right, y up, z to the viewer), the floor at FY.
"""
import sys, os, json, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
from fut import write, KEY
from scipy.spatial.transform import Rotation as AR
from PIL import Image, ImageDraw

DRAFT = '--draft' in sys.argv; PILLS = json.load(open(sys.argv[1])); FY = -.44; B0 = np.array([-.585, FY, .13], F)
nz = Noise(5); r = rng(8); PI = np.pi
def lathe(prof, n, closed=False, a0=0., a1=2 * PI):
    """A profile (radius, height), from below upwards, turned round y; its normals from the profile's own slope."""
    P = np.asarray(prof, F); full = abs(a1 - a0 - 2 * PI) < 1e-6; a = a0 + (a1 - a0) * np.arange(n + (0 if full else 1)) / n; m = len(a); T = np.gradient(P, axis=0); N2 = norm(np.stack([T[:, 1], -T[:, 0]], 1)); c, s = np.cos(a), np.sin(a)
    pos = np.stack([P[:, None, 0] * s[None], np.broadcast_to(P[:, None, 1], (len(P), m)), P[:, None, 0] * c[None]], -1).reshape(-1, 3); nrm = np.stack([N2[:, None, 0] * s[None], np.broadcast_to(N2[:, None, 1], (len(P), m)), N2[:, None, 0] * c[None]], -1).reshape(-1, 3)
    i = np.arange(len(P) - 1)[:, None] * m; j = np.arange(n)[None]; k = (j + 1) % m if full else j + 1; q = np.stack([i + j, i + k, i + m + j, i + k, i + m + k, i + m + j], -1).reshape(-1, 3); M = Mesh(pos, q, nrm); fn = np.cross(M.pos[q[:, 1]] - M.pos[q[:, 0]], M.pos[q[:, 2]] - M.pos[q[:, 0]]); M.idx = q[np.linalg.norm(fn, axis=1) > 1e-12]
    flip = ((fn * M.nrm[q].mean(1)).sum(1) < 0)[np.linalg.norm(fn, axis=1) > 1e-12]; M.idx[flip] = M.idx[flip][:, ::-1]; return M
def rounded(P, rad, n=5):
    """A line of points with its corners rounded: rad, one a point."""
    P = np.asarray(P, float); o = [P[0]]
    for i in range(1, len(P) - 1):
        a, b, c = P[i - 1], P[i], P[i + 1]; u, v = norm(a - b), norm(c - b); d = min(rad[i], .49 * np.linalg.norm(a - b), .49 * np.linalg.norm(c - b)); t = np.linspace(0, 1, n)[:, None]; p, q = b + u * d, b + v * d; o += list((1 - t) ** 2 * p + 2 * t * (1 - t) * b + t ** 2 * q)
    return np.array(o + [P[-1]])

# ================================================================ the bottle ==
RB, HB, RN_, HN, HL = .105, .262, .049, .335, .372                       # the body's radius and height, the neck's, the lip's top
out = rounded([(0, .004), (RB - .022, .000), (RB, .012), (RB, HB), (RN_, HB + .045), (RN_, HN), (RN_ + .013, HN + .004), (RN_ + .013, HL - .004), (RN_ - .007, HL)], [0, .012, .012, .036, .030, .004, .008, .009, 0], 7)
G = {'glass': lathe(out, 40 if DRAFT else 72)}
inn = rounded([(0, .013), (RB - .022, .013), (RB - .0085, .024), (RB - .0085, HB - .004), (RN_ - .009, HB + .044), (RN_ - .009, HL - .002)], [0, .010, .010, .034, .028, 0], 6); G['wall'] = lathe(inn, 40 if DRAFT else 48); G['wall'].idx = G['wall'].idx[:, ::-1]; G['wall'].nrm = -G['wall'].nrm   # (its inside: what is seen through the front)
def tablet(n, R=.0235, H=.0066, plain=False):
    p = np.array([(0, H * 1.08), (R * .72, H), (R - .0022, H * .84), (R, H * .45), (R, -H * .45), (R - .0022, -H * .84), (R * .72, -H), (0, -H * 1.08)]) if plain else rounded([(0, H * 1.12), (R * .70, H * 1.02), (R - .0022, H * .80), (R, H * .45), (R, -H * .45), (R - .0022, -H * .80), (R * .70, -H * 1.02), (0, -H * 1.12)], [0, .002, .0012, .0012, .0012, .0012, .002, 0], 2); m = lathe(p[::-1], n)
    # (its three places in the tablet: what is drawn on it, a pressed line across, is worked out from them)
    m.set(kind=np.clip(np.stack([127.5 + 127.5 * m.pos[:, 0] / R, 127.5 + 127.5 * m.pos[:, 2] / R, np.where(m.pos[:, 1] > H * .75, 255, 0)], 1), 0, 255)); return m
def lay(m, q): R = AR.from_quat(q[3:7]).as_matrix().astype(F); o = m.moved(R, q[:3]); return o
t0, t1 = tablet(10 if DRAFT else 13, plain=True), tablet(16 if DRAFT else 26); IN = [lay(t0, q) for q in PILLS['inside']]; OUT = join([lay(t1, q) for q in PILLS['beside'] if q[1] < .06])
# the label: old laid paper, two ruled borders and three empty lines
W, H = 768, 448; im = Image.new('RGB', (2 * W, 2 * H), '#e9dcbc'); d = ImageDraw.Draw(im); red, ink = '#9a3a2c', '#5b4b3a'; w2, h2 = 2 * W, 2 * H
d.rounded_rectangle((44, 44, w2 - 44, h2 - 44), 46, outline=red, width=13); d.rounded_rectangle((70, 70, w2 - 70, h2 - 70), 30, outline=red, width=4)
for y in (430, 560, 690): d.line((190, y, w2 - 190, y), fill=ink, width=4)
cx, cy = w2 // 2, 232     # (an ornament, no name: a small rosette between two rules)
for k in range(8): a = PI * k / 4; d.ellipse((cx + 46 * np.cos(a) - 17, cy + 46 * np.sin(a) - 17, cx + 46 * np.cos(a) + 17, cy + 46 * np.sin(a) + 17), fill=red)
d.ellipse((cx - 20, cy - 20, cx + 20, cy + 20), fill=red); [d.line((cx + s * 130, cy, cx + s * 420, cy), fill=red, width=6) for s in (-1, 1)]; [d.polygon([(cx + s * 440, cy - 14), (cx + s * 470, cy), (cx + s * 440, cy + 14), (cx + s * 425, cy)], fill=red) for s in (-1, 1)]
A = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(F) / 255; yy, xx = np.mgrid[0:H, 0:W].astype(F); q = np.stack([xx / W * 4, yy / W * 4, 0 * xx], -1); edge = np.minimum(np.minimum(xx, W - xx), np.minimum(yy, H - yy)) / 40
st_ = nz.fbm(q, 1.1, 4); A *= (1 + .05 * nz.fbm(q * 9, 1.7, 2) + .02 * np.sin(yy * .9))[..., None]; A = A * (1 - .22 * smoothstep(.08, .55, st_)[..., None] * np.array([.35, .7, 1.])) ; A *= (1 - .30 * (1 - smoothstep(0, 1.4, edge + .5 * nz.fbm(q, 3, 3)))[..., None] * np.array([.6, .85, 1.])); wear = smoothstep(.42, .60, nz.fbm(q + 5, 2.3, 4)); A = A * (1 - .5 * wear[..., None]) + np.array(srgb('#e4d6b4')) * .5 * wear[..., None]
b = io.BytesIO(); Image.fromarray((np.clip(A, 0, 1) * 255).round().astype(np.uint8)).save(b, 'webp', quality=80); LABEL = b.getvalue()
def label():
    n, k = (36, 14); a = np.linspace(-1.02, 1.02, n + 1) - .20; y = np.linspace(.040, .172, k + 1); S, T_ = np.meshgrid(a, y, indexing='ij'); q = np.stack([S * 2, T_ * 12, 0 * S], -1); lift = .0012 + .0007 * nz.fbm(q, 1.4, 2) + .0035 * np.maximum(np.abs(S + .20) - .93, 0) / .09 * smoothstep(.12, .17, T_); R = RB + lift
    pos = np.stack([R * np.sin(S), T_, R * np.cos(S)], -1).reshape(-1, 3); i = np.arange(n)[:, None] * (k + 1); j = np.arange(k)[None]; f = np.stack([i + j, i + k + 1 + j, i + j + 1, i + j + 1, i + k + 1 + j, i + k + 2 + j], -1).reshape(-1, 3); m = Mesh(pos, f); m.set(uv=np.stack([(S - a[0]) / (a[-1] - a[0]), 1 - (T_ - y[0]) / (y[-1] - y[0])], -1).reshape(-1, 2)); return m
G['label'] = label(); fl0 = Mesh([[-9, 0, -9], [9, 0, -9], [0, 0, 18]], [[0, 2, 1]]); sc_ = Scene(IN + [G['label'], fl0]); IN = [m for m in IN if np.sort(bake(m, sc_, KEY, rays=48, reach=5, eps=6e-4).at['ao'])[-len(m.pos) // 5:].mean() > .16]; say(len(IN), 'of the', len(PILLS['inside']), 'tablets can be seen'); IN = join(IN)
# the cork, drawn, lying before it
def cork():
    n, k = (24, 12) if DRAFT else (44, 22); prof = rounded([(0, .033), (.038, .033), (.0445, .033), (.0385, -.033), (.034, -.033), (0, -.033)], [0, .001, .005, .005, .001, 0], 4); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))]; u = np.linspace(0, L[-1], k + 6); prof = np.stack([np.interp(u, L, prof[:, i]) for i in (0, 1)], 1); m = lathe(prof[::-1], n); X = m.pos * 1.0
    f = nz.fbm(X, 60, 3); pit = smoothstep(.30, .52, nz.fbm(X * np.array([1, .45, 1], F) + 3, 95, 2)); m.pos = m.pos + m.nrm * (.0012 * f - .0030 * pit)[:, None].astype(F); m.normals(); m.set(col=np.clip(lin('#b98a56') * (1 + .34 * f)[:, None] * (1 - .78 * pit)[:, None], 0, 1), rough=.88); return m
ck = cork().moved(AR.from_euler('zyx', [97, 0, 0], degrees=True).as_matrix(), (0, 0, 0)).moved(AR.from_euler('y', -34, degrees=True).as_matrix(), (-.03, 0, .205)); ck.pos[:, 1] -= ck.pos[:, 1].min() - .0004; G['cork'] = ck

# =================================================================== the ear ==
# its axis: from the stalk (right, further back) to the tip (left, nearer). s: 0 at the stalk, 1 at the tip
E0, E1 = np.array([.845, .090, .02]), np.array([.235, .078, .25]); LEN = np.linalg.norm(E1 - E0); ax = norm(E1 - E0); up = norm(np.array([0, 1, 0]) - ax * ax[1]); sd = np.cross(ax, up)
def axis(s): s = np.asarray(s, float)[..., None]; return E0 + (E1 - E0) * s + up * (.010 * np.sin(PI * s) - .006 * s)
def rad(s): s = np.asarray(s, float); return .0860 * np.sqrt(np.clip(1 - np.clip((s - .30) / .735, 0, 1) ** 2.5, 0, 1)) * (.86 + .14 * smoothstep(-.02, .14, s))
NR, NK, HK = 14, 33, .0290
def around(s, th, R): return axis(s) + R[..., None] * (np.cos(th)[..., None] * up + np.sin(th)[..., None] * sd)
# how far the mould has come, at a place on the ear (s along, th round it): it starts at the tip, where the silk was, and runs down between the rows
def ill(s, th): X = np.stack([np.asarray(s) * 3.2, np.cos(th) * .8, np.sin(th) * .8], -1); return smoothstep(.52, .80, np.asarray(s) + .24 * nz.fbm(X + 2, 1.9, 3) + .07 * np.cos(np.asarray(th) + .75))
def kernel(nu, nv):
    t = lambda n: np.sin(np.linspace(-1, 1, n + 1) * PI / 2 * .985) / np.sin(PI / 2 * .985); P, Q = np.meshgrid(t(nu), t(nv), indexing='ij'); return P, Q
P, Q = kernel(8, 5) if not DRAFT else kernel(6, 4); nu, nv = P.shape[0] - 1, P.shape[1] - 1; ii = np.arange(nu)[:, None] * (nv + 1); jj = np.arange(nv)[None]; FQ = np.stack([ii + jj, ii + nv + 1 + jj, ii + jj + 1, ii + jj + 1, ii + nv + 1 + jj, ii + nv + 2 + jj], -1).reshape(-1, 3)
K, KS = [], []; edges = np.linspace(.012, .985, NK + 1); s_of = edges
for i in range(NR):
    for j in range(NK):
        s = (s_of[j] + s_of[min(j + 1, NK)]) / 2 + (.5 * (i % 2)) * .973 / NK; s = s + r.normal() * .0018; th = 2 * PI * (i + .5) / NR + (.018 if i % 2 else -.018) + .32 * s + r.normal() * .012
        if s > .985: continue
        R = float(rad(s)); 
        if np.cos(th) < -.80 or R < .012: continue                              # (it lies on these)
        I = float(ill(s, th)); wide = PI * R / NR * 1.03 * r.uniform(.96, 1.03); long = .5 * .973 / NK * LEN * r.uniform(.95, 1.06) * 1.02; small = smoothstep(1.0, .88, s); hh = HK * r.uniform(.93, 1.06) * (.45 + .55 * small) * (1 - .16 * I * r.random())
        dome = np.clip((1 - np.abs(P) ** 3.6) * (1 - np.abs(Q) ** 3.2), 0, 1) ** .40; dent = r.uniform(0, .16) + .10 * I; z = hh * (dome - dent * np.exp(-(P ** 2 * 2.6 + Q ** 2 * 7)) * dome); swell = .84 + .16 * smoothstep(0, .6, dome)
        n0 = np.cos(th) * up + np.sin(th) * sd; dR = float(rad(s + .01) - rad(s - .01)) / (.02 * LEN); n = norm(n0 - ax * dR * .8 + ax * .10 + sd * r.normal() * .03); tx = norm(np.cross(n, ax)); ty = np.cross(tx, n) * -1; ty = ty if ty @ ax > 0 else -ty; yaw = r.normal() * .05; tx, ty = tx * np.cos(yaw) + ty * np.sin(yaw), ty * np.cos(yaw) - tx * np.sin(yaw)
        c = axis(s) + n0 * (R - hh); V = c + tx * (P * swell * wide)[..., None] + ty * (Q * swell * long)[..., None] + n * z[..., None]; m = Mesh(V.reshape(-1, 3), FQ); fn = np.cross(V[1, 0] - V[0, 0], V[0, 1] - V[0, 0])
        ctr = m.pos.mean(0); 
        if ((m.nrm * (m.pos - (c - n * hh))).sum(1) < 0).mean() > .5: m.idx = m.idx[:, ::-1]; m.nrm = -m.nrm
        # its colours: gold on the crown, pale down its sides; a sick one dull and rose, chalky where the mould lies on it
        a = r.random(); gold = lin('#e09a1a') * (1 - a) + lin('#eebc3c') * a; gold = gold * r.uniform(.86, 1.08); pale = lin('#eed79a'); h1 = smoothstep(.25, .95, dome)[..., None]; hc = pale * (1 - h1) + gold * h1; hc = hc * (1 - .16 * np.exp(-(P ** 2 * 3 + Q ** 2 * 8)) * h1[..., 0])[..., None]
        b_ = r.random(); sick = lin('#a93a50') * b_ + lin('#c4806a') * (1 - b_); chalk = lin('#e9bfc0'); X = V.reshape(-1, 3); f = nz.fbm(X, 46, 3).reshape(P.shape); k = np.clip(I * 1.25 + .30 * f * smoothstep(0, .3, I), 0, 1)[..., None]; low = (1 - smoothstep(.35, .95, dome))[..., None]; ck_ = np.clip(smoothstep(-.05, .45, f)[..., None] * .55 + low * .8, 0, 1) * smoothstep(.35, .85, I); sc = sick * (.80 + .3 * f)[..., None]; sc = sc * (1 - ck_) + chalk * ck_; cc = hc * (1 - k) + sc * k
        m.set(col=np.clip(cc.reshape(-1, 3), 0, 1), rough=.30 + .50 * k.reshape(-1)); K.append(m); KS.append((s, th, I, R))
G['kernels'] = join(K); say(len(K), 'kernels', G['kernels'].tris, 'triangles')
# the cob under them, and in the sick part the felt of the mould, up between the kernels
def quilt(X): return smoothstep(-.02, .42, nz.fbm(np.asarray(X) + 1.7, 15, 3))      # (where it lies as a blanket over the crowns)
def cob():
    ns, nt = (60, 40) if DRAFT else (100, 56); s = np.linspace(-.035, .999, ns); th = np.arange(nt) * 2 * PI / nt; S_, Th = np.meshgrid(s, th, indexing='ij'); I = ill(S_, Th); X = around(S_, Th, rad(np.clip(S_, 0, 1))); f = nz.fbm(X, 40, 4); R = np.maximum(rad(np.clip(S_, 0, .999)) - HK * (.86 - .46 * smoothstep(.25, .9, I)) + .0040 * f * I + HK * .62 * quilt(X) * smoothstep(.70, 1., I), .002); R = np.where(S_ < .01, .030 + (R - .030) * smoothstep(-.03, .01, S_), R); X = around(S_, Th, R)
    i = np.arange(ns - 1)[:, None] * nt; j = np.arange(nt)[None]; k = (j + 1) % nt; m = Mesh(X.reshape(-1, 3), np.stack([i + j, i + k, i + nt + j, i + k, i + nt + k, i + nt + j], -1).reshape(-1, 3))
    if ((m.nrm * (m.pos - axis(S_.reshape(-1)))).sum(1) < 0).mean() > .5: m.idx = m.idx[:, ::-1]; m.nrm = -m.nrm
    w = smoothstep(.2, .7, I).reshape(-1)[:, None]; felt = lin('#f3dcd8') * (1 - smoothstep(-.1, .5, nz.fbm(X.reshape(-1, 3) + 1, 22, 3)))[:, None] + lin('#cf5a72') * smoothstep(-.1, .5, nz.fbm(X.reshape(-1, 3) + 1, 22, 3))[:, None]; m.set(col=np.clip((lin('#a8773f') * (1 - w) + felt * w) * (1 + .3 * f.reshape(-1))[:, None], 0, 1), rough=.95); return m
G['cob'] = cob()
# the husks, drawn back and dry, and the stump of the stalk
def leaf(C, wide, turn, curl, seed, nx=22, ny=34):
    if DRAFT: nx, ny = 12, 20
    C = spline(np.asarray(C, float), ny + 1); T, _, _ = frames(C); t = np.linspace(0, 1, ny + 1); q = rng(seed); side = norm(np.cross(np.broadcast_to(turn, T.shape), T)); nn = np.cross(T, side); w = wide * (np.sin(PI * np.clip(t * .93 + .07, 0, 1) ** .62) ** .75) * (1 - .15 * t) + .004; u = np.linspace(-1, 1, nx + 1); U_, V_ = np.meshgrid(u, t, indexing='ij'); wob = nz.fbm(np.stack([U_ * 1.2 + seed, V_ * 3.5, 0 * U_ + seed], -1), 1.2, 3)
    a = U_ * (curl * (1 - .35 * V_) + .5 * wob * V_); R = w / max(curl, .2); X = C[None] + side[None] * (np.sin(a) * R[None])[..., None] + nn[None] * ((np.cos(a) - 1) * R[None] + .020 * wob * V_ + .0011 * np.sin(U_ * 34) * (1 - .4 * V_))[..., None]
    X[..., 1] = np.maximum(X[..., 1], .0015 + .0006 * np.sin(U_ * 34)); n = ny + 1; i = np.arange(nx)[:, None] * n; j = np.arange(ny)[None]; m = Mesh(X.reshape(-1, 3), np.stack([i + j, i + n + j, i + j + 1, i + j + 1, i + n + j, i + n + 1 + j], -1).reshape(-1, 3))
    if m.nrm[:, 1].mean() < 0: m.idx = m.idx[:, ::-1]; m.nrm = -m.nrm
    f = nz.fbm(np.stack([U_ * 9, V_ * 2.2, 0 * U_ + seed], -1), 1.1, 3); g = (.5 + .5 * f)[..., None]; c = lin('#d8c493') * (1 - g) + lin('#e9dcb4') * g; c = c * (1 - .55 * smoothstep(.0, .35, .22 - V_)[..., None]) + lin('#a8a95e') * .55 * smoothstep(.0, .35, .22 - V_)[..., None]; e = smoothstep(.72, 1.0, np.abs(U_) + .25 * f)[..., None] * smoothstep(.1, .5, V_)[..., None] + smoothstep(.86, 1.0, V_ + .1 * f)[..., None]; c = c * (1 - .6 * np.clip(e, 0, 1)) + lin('#94683a') * .6 * np.clip(e, 0, 1)
    m.set(col=np.clip(c.reshape(-1, 3), 0, 1), rough=.62, kind=np.stack([127.5 + 127.5 * U_.reshape(-1), 255 * V_.reshape(-1)], 1)); return m
b0 = E0 - ax * .012; L = []
L.append(leaf([b0 + up * .030 + ax * .02, b0 + up * .078 - ax * .035, b0 + up * .118 - ax * .115 + sd * .01, b0 + up * .070 - ax * .215 + sd * .03, b0 + up * .012 - ax * .275 + sd * .05], .052, up, 1.0, 3))
L.append(leaf([b0 - sd * .030 + ax * .02, b0 - sd * .066 - ax * .03 + up * .012, b0 - sd * .120 - ax * .075 - up * .035, b0 - sd * .210 - ax * .085 - up * .075, b0 - sd * .300 - ax * .045 - up * .078], .050, up - .5 * sd, .9, 7))
L.append(leaf([b0 + sd * .030 + ax * .02, b0 + sd * .070 - ax * .03 + up * .02, b0 + sd * .115 - ax * .09 + up * .010, b0 + sd * .150 - ax * .175 - up * .055, b0 + sd * .165 - ax * .260 - up * .078], .050, up + .5 * sd, .95, 12))
L.append(leaf([b0 - sd * .022 + up * .024 + ax * .02, b0 - sd * .055 + up * .062 - ax * .040, b0 - sd * .085 + up * .070 - ax * .120, b0 - sd * .105 + up * .010 - ax * .200, b0 - sd * .120 - up * .06 - ax * .250], .045, up - .2 * sd, 1.05, 19))
# (one still clasps the ear along its far side)
L.append(leaf([b0 - sd * .070 - up * .015, axis(.08) - sd * .088 + up * .006, axis(.22) - sd * .094 + up * .014, axis(.36) - sd * .098 + up * .012, axis(.50) - sd * .112 + up * .020], .046, -sd + .3 * up, .7, 25))
G['husk'] = join(L); stalk = tube(spline([E0 + ax * .01, E0 - ax * .05, E0 - ax * .085 - up * .004], 8), np.linspace(.034, .026, 8), 18); stalk.set(col=lin('#b7a670'), rough=.7); G['husk'] = join([G['husk'], stalk.set(kind=np.zeros((len(stalk.pos), 2)))])
# the mould's threads: out of the crevices and over the crowns of the sick kernels; and the last of the silk. root, way (its length in it), colour, a number of chance
def hairs(n):
    M = join(K); a, b, c = (M.pos[M.idx[:, i]] for i in range(3)); ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); X = (a + b + c) / 3; N = norm(M.nrm[M.idx].mean(1)); s = ((X - E0) @ ax) / LEN; rel = X - axis(s); th = np.arctan2(rel @ sd, rel @ up); I = ill(s, th); deep = 1 - np.clip(np.linalg.norm(rel, axis=1) / np.maximum(rad(np.clip(s, 0, .98)), .01), 0, 1); p = ar * smoothstep(.30, .85, I) * (1 + 6 * smoothstep(.02, .25, deep)) * smoothstep(-.35, .35, nz.fbm(X + 4, 17, 3)); q = rng(3); p = p * (1 + 2.5 * quilt(X)); t = q.choice(len(p), n, p=p / p.sum()); w = q.dirichlet((1, 1, 1), n); P0 = a[t] * w[:, :1] + b[t] * w[:, 1:2] + c[t] * w[:, 2:]; P0 = P0 + norm(rel[t]) * (HK * .30 * quilt(P0) * smoothstep(.75, 1., I[t]))[:, None]
    out_ = norm(rel[t]); D = norm(N[t] * .5 + out_ + q.normal(size=(n, 3)) * .95); ln = .009 + .016 * q.random(n) ** 2 * (.5 + I[t]); tone = nz.fbm(P0 + 1, 22, 3); g = np.clip(smoothstep(-.25, .45, tone) * .8 + .25 * q.random(n), 0, 1)[:, None]; C = lin('#f6e7e4') * (1 - g) + lin('#dc7f92') * g; return P0, D * ln[:, None], C
P0, D0, C0 = hairs(900 if DRAFT else 2700); q = rng(9); n = 150; tip = axis(.985); a = q.random(n) * 2 * PI; w = .012 * np.sqrt(q.random(n)); P1 = tip + (np.cos(a) * w)[:, None] * up + (np.sin(a) * w)[:, None] * sd - ax * .012; D1 = norm(ax + .38 * q.normal(size=(n, 3)) - .10 * up) * (.05 + .065 * q.random(n))[:, None]; C1 = lin('#8a5a34') * (.45 + .8 * q.random(n))[:, None]
hp = np.concatenate([P0, P1]); hd = np.concatenate([D0, D1]); hc_ = np.concatenate([C0, C1])

# the small ones on their way up: the two molecules as balls and rods, a few hundred triangles each
from fut import load
HM = load('heroes')[0]; EL = {1: '#e8e6e0', 8: '#d9432f'}
def mini(name, carbon):
    h = HM[name]; X = np.array(h['x'], F); o = []; ic = ball(0)
    for x, z in zip(X, h['z']): o.append(Mesh(ic.pos * (.29 if z == 1 else .42) / h['r'] + x, ic.idx, ic.nrm).set(col=lin(EL.get(z, carbon))))
    for a, b in [tuple(q[:2]) for q in h['b']]: o.append(tube(np.stack([X[a], X[b]]), .17 / h['r'], 4, caps=False).set(col=lin(EL.get(h['z'][a], carbon)) * .5 + lin(EL.get(h['z'][b], carbon)) * .5))
    m = join(o); m.at.pop('uv', None); m.set(rough=.42, ao=1., key=1.); say(name, 'small', m.tris); return m
MINI = {'des': mini('des', '#e0567e'), 'zea': mini('zea', '#8f6ae0')}

# ================================================= colours, light, all in place ==
amber = np.array([1.0, .47, .10], F)
IN.set(col=lin('#f4efe4') * amber * .95, rough=.55); OUT.set(col=lin('#f3efe6'), rough=.62)
w_ = G['wall']; a = np.arctan2(w_.pos[:, 0], w_.pos[:, 2]); far_ = .5 + .5 * np.cos(a - np.arctan2(.62, -.58)); lit = far_ ** 2.2 * smoothstep(.0, .12, w_.pos[:, 1]) * (1 - .55 * smoothstep(.25, .33, w_.pos[:, 1])); w_.set(col=np.clip(lin('#5a2205')[None] * (.30 + .5 * far_)[:, None] + lin('#ff9a2e') * (.42 * lit)[:, None], 0, 1), rough=.6)
G['glass'].set(col=lin('#6e2c08'), rough=.06); G['label'].set(col=np.ones(3), rough=.86)
inside = {'pills': IN, 'spilt': OUT, 'wall': w_, 'glass': G['glass'], 'label': G['label'], 'cork': G['cork']}
for m in inside.values(): m.pos = m.pos + B0
EAR = {'kernels': G['kernels'], 'cob': G['cob'], 'husk': G['husk']}; lift = np.array([0, FY, 0], F)
for m in EAR.values(): m.pos = m.pos + lift
hp = hp + lift; M = {**inside, **EAR}
g = 40; X, Z = np.meshgrid(np.linspace(-1.6, 1.6, g), np.linspace(-1.4, 1.4, g), indexing='ij'); fl = Mesh(np.stack([X, 0 * X + FY, Z], -1).reshape(-1, 3), np.array([[i * g + j, i * g + j + 1, (i + 1) * g + j] for i in range(g - 1) for j in range(g - 1)] + [[i * g + j + 1, (i + 1) * g + j + 1, (i + 1) * g + j] for i in range(g - 1) for j in range(g - 1)]))
solid_ = [M[k] for k in ('spilt', 'label', 'cork', 'kernels', 'cob', 'husk')] + [fl]; rays = 48 if DRAFT else 200
allS = Scene(solid_ + [M['glass']]); open_ = Scene(solid_ + [M['pills']])
for k, m in M.items():
    bake(m, open_ if k in ('pills', 'wall', 'glass') else allS, KEY, rays=rays, reach=.16, soft=.10, thick=.010 if k != 'husk' else .004, eps=6e-4, key_rays=16 if DRAFT else 32)
    if k in ('pills',): m.at['key'] = .45 + .55 * m.at['key']
    if k == 'husk': m.at['thin'] = np.full(len(m.pos), .55, F)
    if k in ('kernels',): m.at['thin'] = np.clip(m.at['thin'] * .8, 0, 1)
    if k in ('kernels', 'cob', 'husk', 'label'): even(m, 'ao'); even(m, 'key')
for k, a in (('pills', 255.), ('spilt', 0.)): M[k].at['kind'] = np.c_[M[k].at['kind'], np.full(len(M[k].pos), a)].astype(F)
M['pills'] = join([M['pills'], M.pop('spilt')]); M['cob'] = join([M['cob'], M.pop('cork')])   # (one draw each)
# a mould's thread is lit as the place it grows from
kd = cKDTree(M['kernels'].pos); _, i_ = kd.query(hp); hl = np.stack([M['kernels'].at['ao'][i_], M['kernels'].at['key'][i_]], 1)
# the floor's shade, on a grid: how open to the room, how much of the key light
gx, gz = 176, 96; X, Z = np.meshgrid(np.linspace(-1.1, 1.1, gx), np.linspace(-.55, .65, gz), indexing='ij'); fm = Mesh(np.stack([X, 0 * X + FY, Z], -1).reshape(-1, 3), np.array([[0, 1, 2]]), np.broadcast_to(np.array([0, 1, 0], F), (gx * gz, 3)).copy())
bake(fm, Scene(solid_[:-1] + [M['glass']]), KEY, rays=rays, reach=.30, soft=.12, thick=.02, eps=6e-4, key_rays=64); from scipy import ndimage as ni
sh = np.stack([ni.gaussian_filter(fm.at[k].reshape(gx, gz), .7) for k in ('ao', 'key')], -1)
box = lambda v: (np.floor(v.min(0) * 1000) / 1000, np.ceil((v.max(0) - v.min(0)) * 1000 + 1) / 1000); ho, hs = box(hp); do, ds = box(hd); u8 = lambda v: np.clip(np.round(v * 255), 0, 255).astype(np.uint8)
write('pair_origin', meshes={**M, **MINI}, arrays={'hp': np.round((hp - ho) / hs * 65535).astype(np.uint16).ravel(), 'hd': np.round((hd - do) / ds * 65535).astype(np.uint16).ravel(), 'hc': u8(np.sqrt(np.c_[hc_, hl])).ravel(), 'floor': u8(sh).ravel()},
    meta=dict(FY=FY, mouth=(B0 + [0, HL, 0]).round(4).tolist(), hairs=[ho.tolist(), hs.tolist(), do.tolist(), ds.tolist()], floor=[-1.1, 1.1, -.55, .65, gx, gz], sick=(axis(.80) + up * .07 + lift).round(4).tolist()), images={'label': LABEL})
