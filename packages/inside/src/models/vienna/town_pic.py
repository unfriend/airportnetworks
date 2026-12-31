# the town's picture, by tiles of plain ground, laid into the picture round the park
import sys, time; from relight import *; import polar
OUT = f'{geo.D}/town'; os.makedirs(OUT, exist_ok=True); STEP, TILE, MARG = .6, 1200., 190.
@nb.njit(parallel=True, fastmath=True, cache=True)
def lay(T, x, y, own, out, n):   # the mean of n places a texel; own: which are this tile's
    h, w, c = T.shape
    for j in nb.prange(x.shape[0]):
        for i in range(x.shape[1]):
            if not own[j, i]: continue
            a = int(x[j, i]); b = int(y[j, i])
            if a < 0 or b < 0 or a >= w-1 or b >= h-1: continue
            f = x[j, i]-a; g = y[j, i]-b
            for k in range(c): out[j//n, i//n, k] += (T[b, a, k]*(1-f)+T[b, a+1, k]*f)*(1-g)+(T[b+1, a, k]*(1-f)+T[b+1, a+1, k]*f)*g
            out[j//n, i//n, c] += 1
def one(e0, n0, z=18):
    half = TILE/2+MARG; n = int(round(2*half/STEP)); R = bake(e0, n0, half, n, z); L = light(R); T = R['A']*L/FLAT; W = R['wet']; dark = np.array([.020, .030, .028], 'f4')*(.35+.65*R['see']*(.45+.55*R['sun']))[..., None]
    return R, np.concatenate([np.where(W[..., None] > .5, dark, T), W[..., None]], -1).astype('f4'), n, half
if __name__ == '__main__':
    t0 = time.time(); N = 3; W, H = polar.W, polar.H; w2, h2 = 1024, 854; tiles = np.arange(-2600.+TILE/2, 2600+TILE/2, TILE); OUT = f'{geo.D}/town3'; os.makedirs(OUT, exist_ok=True)
    u, v = np.meshgrid((np.arange(W*N)+.5)/W/N, (np.arange(H*N)+.5)/H/N); E, M = polar.place(u, v); u2, v2 = np.meshgrid((np.arange(w2*N)+.5)/w2/N, (np.arange(h2*N)+.5)/h2/N); K = {'round': (E.astype('f4'), M.astype('f4')), 'real': ((-632+1640*u2).astype('f4'), (688-1366.667*v2).astype('f4'))}; del u, v, E, M
    for a in tiles:
        for b in tiles:
            if all(os.path.exists(f'{OUT}/{k}_{int(a)}_{int(b)}.npz') for k in K): continue
            hit = {k: (abs(E-a) <= TILE/2) & (abs(M-b) <= TILE/2) for k, (E, M) in K.items()}
            if not any(o.any() for o in hit.values()): continue
            R, T, n, half = one(a, b)
            for k, own in hit.items():
                if own.sum() < 9: np.savez(f'{OUT}/{k}_{int(a)}_{int(b)}.npz', o=np.zeros((0, 0, 5), 'f4'), at=np.array([0, 0])); continue
                E, M = K[k]; js = np.nonzero(own.any(1))[0]; is_ = np.nonzero(own.any(0))[0]; j0, j1 = js[0]//N*N, (js[-1]//N+1)*N; i0, i1 = is_[0]//N*N, (is_[-1]//N+1)*N
                x = ((E[j0:j1, i0:i1]-a+half)/STEP-.5).astype('f4'); y = ((b+half-M[j0:j1, i0:i1])/STEP-.5).astype('f4'); o = np.zeros(((j1-j0)//N, (i1-i0)//N, 5), 'f4'); lay(T, x, y, own[j0:j1, i0:i1], o, N); np.savez(f'{OUT}/{k}_{int(a)}_{int(b)}.npz', o=o, at=np.array([j0//N, i0//N]))
            print(int(a), int(b), 'there', R['there'].mean().round(3), 'wet', R['wet'].mean().round(3), round(time.time()-t0), 's', flush=True); del R, T
    for k, (w, h) in {'round': (W, H), 'real': (w2, h2)}.items():
        P = np.zeros((h, w, 5), 'f4')
        for f in glob.glob(f'{OUT}/{k}_*.npz'):
            d = np.load(f); j, i = d['at']; o = d['o']
            if o.size: P[j:j+o.shape[0], i:i+o.shape[1]] += o
        P = P[..., :4]/np.maximum(P[..., 4:], 1); np.save(f'{OUT}/{k}.npy', P.astype('f4')); save('t_'+k, P[::2, ::2, :3]*FLAT*1.5 if k == 'round' else P[..., :3]*FLAT*1.5)
