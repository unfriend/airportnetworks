"""The plates' camera: one picture of a Soup (br_grow.py), straight along the way's own view (level at the cut, PITCH degrees down), lit as the film layer lights
(a warm key from the upper left, a cool one from the right, the open sky's share, light that comes through), with every point's way and depth beside it."""
from br_grow import *
from PIL import Image
import resource
resource.setrlimit(resource.RLIMIT_DATA, (int(3.9e9), resource.getrlimit(resource.RLIMIT_DATA)[1]))   # (the machine is shared: better this job stops than another's)
PITCH = 12.; _c, _s = np.cos(np.radians(PITCH)), np.sin(np.radians(PITCH))
VIEW = np.array([0, -_s, -_c]); UP = np.array([0, _c, -_s]); RIGHT = np.array([1., 0, 0])   # (block frame: the way you look, up and right in the picture)
KEYV = norm(np.array([-.62, .66, .58])); KEY = RIGHT * KEYV[0] + UP * KEYV[1] - VIEW * KEYV[2]
LIT = dict(key=(3.05, 2.62, 2.06), fill=(.16, .23, .36), sky=(.27, .28, .34), low=(.20, .11, .085), rim=(.26, .34, .46), soft=.30)
GLOSS = np.array([[.05, 14], [.42, 34], [.30, 30], [.22, 30], [.26, 34], [.22, 30], [.42, 34], [.3, 30], [2.1, 70], [.6, 40]] + [[.3, 30]] * 246, F)   # (by kind: how strong, how tight a wet highlight is; 8: vessels)

class Plate:
    """w, h: micrometres across and up; (x, y): its middle, where the lines of sight cross the plane Z = z; px, py: its pixels"""
    def __init__(s, x, y, w, h, px, z=0.): s.x, s.y, s.w, s.h, s.z, s.px, s.py = x, y, w, h, z, px, int(round(px * h / w))
    def xy(s, i, j): return s.x + ((i + .5) / s.px - .5) * s.w, s.y + (.5 - (j + .5) / s.py) * s.h
    def ray(s, X, Y, back): return np.stack([X - VIEW[0] * back, Y - VIEW[1] * back, np.full_like(X, s.z) - VIEW[2] * back], -1)

def render(soup, pl, ss=2, ao=20, reach=None, lift=.15, keys=8, haze=None, back=None, far=None, thin=None, post=None, workers=2, seed=0, lit=LIT):
    """linear colour, normal in the view's axes, how far the first thing stands from the plane Z = z towards you (micrometres), and which kind it is"""
    e = rtcs.EmbreeScene(); TriangleMesh(e, soup.V, soup.I); t0 = time.time(); e.run(np.zeros((1, 3), F), np.array([[0, 0, 1]], F)); say(f'   ray tree of {len(soup.I) / 1e6:.1f} M triangles in {time.time() - t0:.0f} s'); W, H = pl.px * ss, pl.py * ss; back = back or pl.w * 2; reach = reach or pl.w * .03; row = 48; HM = hemi(ao * 8, 3); KH = hemi(keys * 8, 1); kt, kb = onb(KEY[None].astype(F)); eps = pl.w / pl.px * lift
    thick = thin or pl.w * .01; far = far if far is not None else pl.w * .4; q = Plate(pl.x, pl.y, pl.w, pl.h, W, pl.z); q.py = H; L = {k: np.array(v) for k, v in lit.items() if k != 'soft'}
    def part(j0):
        j1 = min(H, j0 + row); r = rng(seed * 7919 + j0); jj, ii = np.mgrid[j0:j1, 0:W]; X, Y = q.xy(ii.ravel(), jj.ravel()); O = q.ray(X, Y, back).astype(F); n = len(O); D = np.broadcast_to(VIEW.astype(F), O.shape).copy(); g = e.run(O, D, output=1); t = g['primID']; more = np.zeros(n, F)
        for _ in range(8 if soup.veil else 0):
            w = t >= soup.veil
            if not w.any(): break
            more[w] += g['tfar'][w] + eps * 3; g2 = e.run((O[w] + D[w] * more[w][:, None]).astype(F), D[w], output=1); t[w] = g2['primID']
            for q_ in ('u', 'v', 'tfar'): g[q_][w] = g2[q_]
        ok = t >= 0
        col = np.zeros((n, 3), F); nv = np.zeros((n, 3), F); nv[:, 2] = 1; hgt = np.full(n, -far, F); kind = np.full(n, 255, np.uint8); 
        if ok.any():
            tri = t[ok]; ix = soup.I[tri]; U, V = g['u'][ok], g['v'][ok]; w = np.stack([1 - U - V, U, V], 1)[..., None]; N = norm((soup.N[ix] * w).sum(1)); C = (soup.C[ix] * w).sum(1); K = soup.K[tri]; d = g['tfar'][ok] + more[ok]; P = O[ok] + D[ok] * d[:, None]; s = np.sign((N @ -VIEW)); N = N * np.where(s == 0, 1, s)[:, None].astype(F)
            if soup.tint: C = soup.tint(P, N, C, K)
            m = len(P); A = P + N * eps; T, B = onb(N); a = np.zeros(m, F); sk = np.zeros((m, 3), F); pick = r.integers(0, 8, m); rot = r.random(m) * 6.2832; c_, s_ = np.cos(rot).astype(F)[:, None], np.sin(rot).astype(F)[:, None]; T, B = T * c_ + B * s_, B * c_ - T * s_
            for k in range(ao):
                h_ = HM[k * 8 + pick]; G = T * h_[:, :1] + B * h_[:, 1:2] + N * h_[:, 2:]; dd = e.run(A.astype(F), G.astype(F), query='DISTANCE'); o = np.clip(np.where(dd > 1e30, 1, dd / reach), 0, 1) ** .7; a += o; up = (.5 + .5 * (G @ UP))[:, None]; sk += o[:, None] * (L['low'] * (1 - up) + L['sky'] * up)
            a /= ao; sk /= ao; kk = np.zeros(m, F)
            for k in range(keys): h_ = KH[k * 8 + pick]; G = norm(KEY + (kt[0] * h_[:, :1] + kb[0] * h_[:, 1:2]) * lit['soft']); kk += e.run(A.astype(F), G.astype(F), query='DISTANCE') > reach * 14
            kk /= keys; th = np.zeros(m, F)
            for k in range(3): G = -(N + .6 * norm(r.normal(size=(m, 3)))).astype(F); G = norm(G).astype(F); dd = e.run((P - N * eps * 2).astype(F), G, query='DISTANCE'); th += np.exp(-np.minimum(dd, 1e4) / thick)
            th /= 3; nl = N @ KEY; wrap = np.clip((nl + .28) / 1.28, 0, 1) * (.12 + .88 * kk); v = N @ -VIEW; fr = (1 - np.clip(v, 0, 1)) ** 3; fl = np.clip(N @ norm(RIGHT * .8 + UP * .05 - VIEW * .5) + .1, 0, 1) * a
            ac = a[:, None] / (1 - np.clip(C, 0, .9) * (1 - a[:, None])); E = L['key'] * wrap[:, None] + L['fill'] * fl[:, None] + sk * ac * (.35 + .65 * a[:, None]); back_ = C ** .7 * th[:, None] * L['key'] * (.10 + .22 * np.clip(-nl + .3, 0, 1)[:, None] * (.3 + .7 * a[:, None]))
            H_ = norm(KEY - VIEW); gl = GLOSS[K]; nh = np.clip(N @ H_, 0, 1); sp = (nh ** gl[:, 1] + .16 * nh ** (gl[:, 1] * .2)) * gl[:, 0] * kk * (.4 + .6 * a); c = C * E * .56 + back_ + L['rim'] * (fr * a * (.5 + .5 * np.clip(N @ RIGHT + .4, 0, 1)))[:, None] * (.25 + .75 * C) + sp[:, None] * L['key'] * .16
            hh = (back - d).astype(F); c = haze(c, P, hh) if haze else c; col[ok] = c; nv[ok] = np.stack([N @ RIGHT, N @ UP, N @ -VIEW], 1); hgt[ok] = hh; kind[ok] = K
        if post: col = post(col, X, Y, ok)
        k = (j1 - j0) // ss; f = lambda a: a.reshape(k, ss, pl.px, ss, -1).mean((1, 3)); return f(col).astype(F), f(nv).astype(F), f(hgt).astype(F)[..., 0], kind.reshape(j1 - j0, W)[::ss, ::ss]
    row = row // ss * ss; todo = list(range(0, H, row)); 
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(workers) as pool: R = list(pool.map(part, todo))
    return [np.concatenate([a[i] for a in R]) for i in range(4)]
def tone(c, ex=1.): return np.sqrt(np.clip(1 - np.exp(-np.clip(c, 0, None) * ex * 1.25), 0, 1))   # (only for looking at a plate alone)
def save(c, path, ex=1.): Image.fromarray((tone(c, ex) * 255).astype(np.uint8)).save(path)
