from bake import *
import time, json
SUN = (270., 22.); NOON = (152., 53.); WARM = np.array([1.0, .72, .43], 'f4'); COOL = np.array([.46, .60, .92], 'f4'); KS, KA = 2.6, .62; FLAT = KS*math.sin(math.radians(22))*WARM+KA*COOL
def step(az): a = math.radians(az); return math.sin(a), -math.cos(a)
DIRS = np.array([[math.cos(a), math.sin(a)] for a in np.arange(12)/12*2*math.pi+.13]); Y3 = np.array([.3, .6, .1], 'f4')
def polys(files, keep, e0, n0, half, n):   # a share (0..1) of each cell, from outlines in degrees
    im = Image.new('L', (2*n, 2*n), 0); k = n/half
    for f in glob.glob(files):
        for x in json.load(open(f)).get('features', []):
            if not keep(x['properties']): continue
            g = x['geometry']
            for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
                R = []
                for r in p: a = np.array([q[:2] for q in r]); e, m = geo.en(a[:, 1], a[:, 0]); e, m = geo.warp('ours', e, m); R.append(((e-e0+half)*k, (n0+half-m)*k))
                x_, y_ = R[0]
                if x_.max() < 0 or y_.max() < 0 or x_.min() > 2*n or y_.min() > 2*n: continue
                if 0.5*abs(np.dot(x_[:-1], y_[1:])-np.dot(x_[1:], y_[:-1]))/k/k < 150: continue
                q = [max(0, int(x_.min())-1), max(0, int(y_.min())-1), min(2*n, int(x_.max())+2), min(2*n, int(y_.max())+2)]; m = Image.new('L', (q[2]-q[0], q[3]-q[1]), 0); d = ImageDraw.Draw(m); d.polygon([(u-q[0], v-q[1]) for u, v in zip(*R[0])], fill=255)
                for r in R[1:]: d.polygon([(u-q[0], v-q[1]) for u, v in zip(*r)], fill=0)
                im.paste(255, (q[0], q[1]), m)
    return np.asarray(im.resize((n, n), Image.BOX)).astype('f4')/255
WET = lambda p: p.get('LAYER') in ('Natürliches Gewässer', 'Sonstige Gewässerfläche')
def filled(A, w, r):   # each place's colour where it is known, its neighbours' of the same kind where not
    m = np.zeros(A.shape[:2], 'f4')+1e-6; s = np.zeros_like(A)
    for q in (r, 3*r, 9*r): b = nd.gaussian_filter(w, q); k = np.clip(1-m, 0, 1)*b; s += k[..., None]*np.stack([nd.gaussian_filter(A[..., c]*w, q)/(b+1e-6) for c in range(3)], -1); m += k
    s /= m[..., None]; k = np.clip(w, 0, 1)[..., None]; return A*k+s*(1-k)
def bake(e0, n0, half, n, z=18, trees=None):
    E, N, st = grid(e0, n0, half, n); te, tn = geo.warp('theirs', E, N); la, lo = geo.ll(te, tn); X, Y = geo.tm(la, lo); del te, tn, E, N
    D = height('dom', X, Y); G = height('dgm', X, Y); there = ~np.isnan(D) & ~np.isnan(G); del X, Y; G = np.where(np.isnan(G), 170. if np.isnan(G).all() else np.nanmean(G), G); D = np.where(there, D, G); D = np.clip(D, G-6, G+160); P, ok = photo(z, la, lo); P = P.astype('f4')*np.array([1.03, .935, 1.16], 'f4'); del la, lo
    B = houses(e0, n0, half, n) > 0; h = D-G; wet = polys(f'{geo.D}/wfs/FMZKGEWOGD_*.json', WET, e0, n0, half, n)
    s = P.sum(-1)+1e-4; green = nd.gaussian_filter((2*P[..., 1]-P[..., 0]-P[..., 2])/s, .8); tree = (h > 2.2) & (green > .06) & ~B & (wet < .5); veg = (green > .06) & ~B
    # (what is parked in the streets, wires, lamps: gone; what stands higher and is no house or tree is a bridge, a stand, a shed: kept, smoothed)
    low = ~B & ~tree; D = np.where(low & (h < 4.6), G, D); D = np.where(low & (h >= 4.6), nd.median_filter(D, size=max(3, int(4/st)|1)), D); D = np.where((wet > .5) & (h < 3), G, D)
    hall = None
    if abs(e0) < half+40 and abs(n0) < half+40:
        g = (np.arange(n)+.5)/n*2*half-half; EE, NN = np.meshgrid(e0+g, n0-g); b = math.radians(47); x_ = EE*math.cos(b)-NN*math.sin(b); z_ = -(EE*math.sin(b)+NN*math.cos(b)); hall = (abs(x_) < 18.4) & (abs(z_-2) < 18.4); rim = hall & ((abs(x_) > 17.7) | (abs(z_-2) > 17.7)); lid = (abs(x_) < 4.2) & (abs(z_-10) < 4.2); tree = tree & ~hall
        gd = float(np.median(G[hall])) if hall.any() else 0; D = np.where(hall, gd+7.5, D); B = B | hall
    # -- what the photograph's own light was, and what is left without it
    dx, dy = step(NOON[0]); vis = shade(D, st, dx, dy, math.tan(math.radians(NOON[1])), .05, 80); rings = np.unique(np.maximum(np.array([1.5, 3, 5, 8, 12, 18, 26, 36, 50]), st)); see = sky(D, st, DIRS, rings)
    Hs = nd.gaussian_filter(D, max(.5, .6/st)); gy, gx = np.gradient(Hs, st); gn = -gy; k = np.minimum(1, 1.4/np.maximum(np.hypot(gx, gn), 1e-6)); gx = gx*k; gn = gn*k; q = 1/np.sqrt(1+gx*gx+gn*gn); del Hs, gy, k
    def lit(az, el): a, b = math.radians(az), math.radians(el); return np.clip((-gx*math.sin(a)*math.cos(b)-gn*math.cos(a)*math.cos(b)+math.sin(b))*q, 0, None)
    old = .30*see*(.5+.5*q)+.95*lit(*NOON)*vis+.05; A = P/old[..., None]; w = np.clip((old-.34)/.30, 0, 1)
    out = np.zeros_like(A); T = tree | (veg & (h < 2.2)); rest = ~B & ~T
    for m in (B, T, rest): out = np.where(m[..., None], filled(A, (w*m*(wet < .5)).astype('f4'), 1.6/st), out)
    A = out; Y = A@Y3; Y[Y < 1e-4] = 1e-4
    # -- colours of an evening: grey roofs warm grey, tiles old, nothing blue, no white over what a house has
    c = A/Y[..., None]; red = np.clip((c[..., 0]-1.12)/.35, 0, 1)*~T; g = np.clip((green-.03)/.06, 0, 1)*T; grey = np.array([1.05, 1.0, .90], 'f4')
    k = np.clip(np.maximum(.95*red*B, g), .16, 1)[..., None]; c = grey*(1-k)+c*k; c = np.where((B & (red > .1))[..., None], c*(1-.35*red[..., None])+.35*red[..., None]*np.array([1.52, .84, .52], 'f4'), c); Y = np.where(T, np.minimum(Y, .13), Y/(1+np.maximum(0, Y-.16)*1.6)); Y = np.where(B, .035+.80*Y, Y); A = c*Y[..., None]
    A = np.where(tree[..., None], A*np.array([1.02, .98, .80], 'f4'), A)
    if hall is not None and hall.any():
        A = np.where(hall[..., None], np.array([.105, .118, .058], 'f4')*(1+.25*np.sin(3.1*x_+2*np.sin(1.3*z_)))[..., None], A); A = np.where(rim[..., None], np.array([.42, .41, .39], 'f4'), A); A = np.where(lid[..., None], np.array([.30, .27, .22], 'f4'), A)
    return dict(D=D, G=G, h=h, B=B, tree=tree, veg=veg, see=see, A=A, wet=wet, lit=lit, q=q, st=st, there=there, P=P)
def light(R):
    D, st = R['D'], R['st']; dx, dy = step(SUN[0]); vis = shade(D, st, dx, dy, math.tan(math.radians(SUN[1])), .035, 170); R['sun'] = vis; L = R['lit'](*SUN)
    return KS*(L*vis)[..., None]*WARM+KA*(R['see']*(.5+.5*R['q']))[..., None]*COOL+.12*(1-R['see'])[..., None]*np.array([1, .80, .60], 'f4')
if __name__ == '__main__':
    t0 = time.time(); e0, n0, half, n = map(float, sys.argv[1:5]); z = int(sys.argv[5]); R = bake(e0, n0, half, int(n), z); L = light(R); A = R['A']; print('t', time.time()-t0, 'there', R['there'].mean(), 'albedo', np.percentile(A.reshape(-1, 3), [5, 50, 95], 0).round(3).tolist())
    T = A*L/FLAT; T = np.where(R['wet'][..., None] > .5, np.array([.02, .03, .028], 'f4')*(.4+.6*R['see'][..., None]), T); save('t_albedo', A*2); save('t_T', T*FLAT*1.5)
