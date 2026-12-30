import geo, sys, os, math, glob, pickle, numpy as np, numba as nb
from PIL import Image, ImageDraw
from scipy import ndimage as nd
lin = lambda c: np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4).astype('f4'); srgb = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.clip(c, 0, None)**(1/2.4)-.055)
LIN = lin(np.arange(256)/255.)
SHEETS = {}
def sheets(kind):
    if kind not in SHEETS:
        S = {}
        for f in glob.glob(f'{geo.D}/dom/n/*_{kind}.npy'):
            t = os.path.basename(f).split('_'); b, q = int(t[0]), int(t[1]); r, c = b//10, b % 10   # (35_2: the sheet 35 is 5 km wide, its second quarter)
            S[f] = ((c-5)*5000+(2500 if q in (2, 4) else 0), 345000-(r-3)*5000-(2500 if q in (3, 4) else 0), np.load(f, mmap_mode='r'))
        SHEETS[kind] = S
    return SHEETS[kind]
def height(kind, X, Y):
    st = .5 if kind == 'dom' else 1.; out = np.full(X.shape, np.nan, 'f4')
    for f, (x0, y0, a) in sheets(kind).items():
        m = (X >= x0) & (X < x0+2500) & (Y <= y0) & (Y > y0-2500)
        if not m.any(): continue
        x = (X[m]-x0)/st; y = (y0-Y[m])/st; i0, i1, j0, j1 = int(x.min()), int(x.max())+2, int(y.min()), int(y.max())+2; q = np.asarray(a[j0:j1+1, i0:i1+1]).astype('f4'); q[q < -9000] = np.nan; q /= 100
        out[m] = geo.bil(q, x-i0, y-j0)
    return out
PH = {}
def photo1(z, la, lo):
    if z not in PH: PH[z] = (np.load(f'{geo.D}/m{z}.npy', mmap_mode='r'), np.load(f'{geo.D}/m{z}o.npy'))
    m, (zz, x0, y0) = PH[z]; k = 2.**z*256; x = (lo+180)/360*k-x0*256-.5; y = (1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*k-y0*256-.5
    ok = (x > 1) & (y > 1) & (x < m.shape[1]-3) & (y < m.shape[0]-3)
    if not ok.any(): return np.zeros(la.shape+(3,), 'f4'), ok
    i0, i1, j0, j1 = int(x[ok].min()), int(x[ok].max())+3, int(y[ok].min()), int(y[ok].max())+3
    return geo.bil(LIN[np.asarray(m[j0:j1, i0:i1])], np.clip(x-i0, 0, i1-i0-2), np.clip(y-j0, 0, j1-j0-2)), ok
def photo(z, la, lo):   # (the finest there is; where that has no tile the next)
    P, ok = photo1(z, la, lo); ok = ok & (nd.minimum_filter(P.sum(-1), 9) > 1e-4) if P.ndim == 3 else ok
    for q in (17, 16, 15):
        if ok.all() or q >= z or not os.path.exists(f'{geo.D}/m{q}.npy'): continue
        A, a = photo1(q, la, lo); m = ~ok & a; P[m] = A[m]; ok = ok | m
    return P, ok
@nb.njit(parallel=True, fastmath=True, cache=True)
def shade(H, step, dx, dy, tan, soft, reach):   # the light's share at each place: from where it stands (dx, dy a step to it, in cells), tan its height; soft: half its breadth (tan)
    h, w = H.shape; S = np.ones((h, w), np.float32); n = int(reach/step)
    for j in nb.prange(h):
        for i in range(w):
            z = H[j, i]+.05; m = 1e9
            for k in range(1, n):
                t = k*1.; x = i+dx*t; y = j+dy*t
                if x < 0 or y < 0 or x >= w-1 or y >= h-1: break
                a = int(x); b = int(y); f = x-a; g = y-b; v = (H[b, a]*(1-f)+H[b, a+1]*f)*(1-g)+(H[b+1, a]*(1-f)+H[b+1, a+1]*f)*g; q = tan-(v-z)/(t*step)
                if q < m: m = q
                if m < -soft: break
                if t*step*tan > 90: break
            S[j, i] = min(1., max(0., .5+.5*m/soft))
    return S
@nb.njit(parallel=True, fastmath=True, cache=True)
def sky(H, step, dirs, rings):   # the share of the sky a place sees (cosine)
    h, w = H.shape; S = np.zeros((h, w), np.float32); K = len(dirs)
    for j in nb.prange(h):
        for i in range(w):
            z = H[j, i]; s = 0.
            for d in range(K):
                c, e = dirs[d]; m = 0.
                for r in rings:
                    x = int(i+c*r/step+.5); y = int(j+e*r/step+.5)
                    if x < 0 or y < 0 or x >= w or y >= h: break
                    q = (H[y, x]-z)/r
                    if q > m: m = q
                s += 1/(1+m*m)
            S[j, i] = s/K
    return S
def grid(e0, n0, half, n):
    g = (np.arange(n)+.5)/n*2*half-half; E, N = np.meshgrid(e0+g, n0-g); return E, N, 2*half/n
def houses(e0, n0, half, n):   # the houses' share of each cell (0, 1) and their number, by the outlines
    im = Image.new('I', (n, n), 0); d = ImageDraw.Draw(im); k = n/2/half; no = 0
    for f in glob.glob(f'{geo.D}/lod2/n/*.pkl'):
        for foot, z0, lo, hi, _ in pickle.load(open(f, 'rb'))[0]:
            no += 1
            for rings in foot:
                a = rings[0]; x = (a[:, 0]-e0+half)*k; y = (n0+half-a[:, 1])*k
                if x.max() < 0 or y.max() < 0 or x.min() > n or y.min() > n or len(a) < 4: continue
                if len(rings) == 1: d.polygon(list(zip(x, y)), fill=no)
                else:
                    q = [int(x.min())-1, int(y.min())-1, int(x.max())+2, int(y.max())+2]; m = Image.new('1', (q[2]-q[0], q[3]-q[1]), 0); e = ImageDraw.Draw(m); e.polygon([(u-q[0], v-q[1]) for u, v in zip(x, y)], fill=1)
                    for r in rings[1:]: e.polygon([((u-e0+half)*k-q[0], (n0+half-v)*k-q[1]) for u, v in r], fill=0)
                    im.paste(no, (q[0], q[1]), m)
    return np.asarray(im)
def save(name, c): Image.fromarray((np.clip(srgb(c), 0, 1)*255+.5).astype('u1')).save(f'{geo.D}/out/{name}.png')
