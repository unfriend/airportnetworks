# the land under the seat, 48 km across, in the same evening: the region's picture (evening.around), closer together in its middle
import sys, time; from relight import *; from town_pic import lay
CE, CN, HALF, BEND, SIZE, N = -2600., -2300., 24000., 3., 2048, 3; TILE, MARG, STEP = 3600., 260., 2.; OUT = f'{geo.D}/around'; os.makedirs(OUT, exist_ok=True)
def back(w): t = (w-.5)*2/(1+BEND); return np.sign(t)*abs(t)/(1-BEND*abs(t))*HALF   # w = .5 + .5 (1 + bend) g / (1 + bend |g|)
if __name__ == '__main__':
    t0 = time.time(); a = (np.arange(SIZE*N)+.5)/SIZE/N; E, S = np.meshgrid(back(a).astype('f4')+CE, back(a).astype('f4')-CN); M = -S; del S; g = np.arange(-7, 7)*TILE+TILE/2
    for ce in g:
        for cn in g:
            f = f'{OUT}/r_{int(ce)}_{int(cn)}.npz'
            if os.path.exists(f) or max(abs(ce+2000), abs(cn+2000)) > 12000+TILE/2: continue
            own = (abs(E-ce) <= TILE/2) & (abs(M-cn) <= TILE/2) & (E > -13800) & (E < 9800) & (M > -13800) & (M < 9800)
            if own.sum() < 9: continue
            half = TILE/2+MARG; n = int(2*half/STEP); R = bake(ce, cn, half, n, 16); L = light(R); T = R['A']*L/FLAT; th = nd.gaussian_filter(R['there'].astype('f4'), 60)[..., None]; th = np.clip(2*th-1, 0, 1)
            flat = R['A']*np.where(R['tree'][..., None] | (R['veg'][..., None] & (R['A']@Y3 < .07)[..., None]), .72, .92); T = T*th+flat*(1-th); W = R['wet']; dark = np.array([.020, .030, .028], 'f4')*(.35+.65*R['see']*(.45+.55*R['sun']))[..., None]
            T = np.concatenate([np.where(W[..., None] > .5, dark, T), W[..., None]], -1).astype('f4'); js = np.nonzero(own.any(1))[0]; is_ = np.nonzero(own.any(0))[0]; j0, j1 = js[0]//N*N, (js[-1]//N+1)*N; i0, i1 = is_[0]//N*N, (is_[-1]//N+1)*N
            o = np.zeros(((j1-j0)//N, (i1-i0)//N, 5), 'f4'); lay(T, ((E[j0:j1, i0:i1]-ce+half)/STEP-.5).astype('f4'), ((cn+half-M[j0:j1, i0:i1])/STEP-.5).astype('f4'), own[j0:j1, i0:i1], o, N); np.savez(f, o=o, at=np.array([j0//N, i0//N])); print(int(ce), int(cn), 'there', R['there'].mean().round(2), round(time.time()-t0), 's', flush=True); del R, T, L
    P = np.zeros((SIZE, SIZE, 5), 'f4')
    for f in glob.glob(OUT+'/r_*.npz'): d = np.load(f); j, i = d['at']; o = d['o']; P[j:j+o.shape[0], i:i+o.shape[1]] += o
    # beyond: the coarse picture, as flat land
    e, m = E[1::N, 1::N], M[1::N, 1::N]; te, tn = geo.warp('theirs', e, m); la, lo = geo.ll(te, tn); Q, ok = photo1(13, la, lo); Q = Q*np.array([1.03, .935, 1.16], 'f4')/1.05; y = Q@Y3; Q = Q*.78
    k = np.clip(P[..., 4:]/(N*N), 0, 1); far = np.minimum.reduce([e+13800, 9800-e, m+13800, 9800-m]); k = k*np.clip(far/900, 0, 1)[..., None]; P = P[..., :4]/np.maximum(P[..., 4:], 1); P = np.concatenate([P[..., :3]*k+Q*(1-k), P[..., 3:]*k], -1); np.save(OUT+'/around.npy', P.astype('f4')); save('t_around', P[::2, ::2, :3]*FLAT*1.5); print('done', ok.mean())
