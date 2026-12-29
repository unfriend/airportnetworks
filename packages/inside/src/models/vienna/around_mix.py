# the last step of around_pic.py: the baked middle, and beyond it the coarse picture, brought to the middle's colours by what the two say of the same places
from around_pic import *
from scipy import ndimage as nd
P = np.zeros((SIZE, SIZE, 5), 'f4')
for f in glob.glob(OUT+'/r_*.npz'): d = np.load(f); j, i = d['at']; o = d['o']; P[j:j+o.shape[0], i:i+o.shape[1]] += o
a = (np.arange(SIZE)+.5)/SIZE; e, m = np.meshgrid(back(a).astype('f4')+CE, back(a).astype('f4')-CN); m = -m
te, tn = geo.warp('theirs', e, m); la, lo = geo.ll(te, tn); Q, ok = photo1(13, la, lo); print('photo', ok.mean())
k = np.clip(P[..., 4:]/(N*N), 0, 1); far = np.minimum.reduce([e+13800, 9800-e, m+13800, 9800-m]); w = k[..., 0]*np.clip(far/1500, 0, 1); P = P[..., :4]/np.maximum(P[..., 4:], 1)
K = (22, 14, 14); lo_, hi_ = np.array([-5., -.6, -.6]), np.array([0., .6, .6]); G = nd.gaussian_filter(Q, (1.2, 1.2, 0))+1e-4
def at(G): y = G@Y3; return np.stack([(np.log(y)-lo_[0])/(hi_[0]-lo_[0])*(K[0]-1), (np.log(G[..., 0]/G[..., 1])-lo_[1])/1.2*(K[1]-1), (np.log(G[..., 2]/G[..., 1])-lo_[2])/1.2*(K[2]-1)])
S = at(G); S = np.stack([np.clip(S[i], 0, K[i]-1) for i in range(3)]); own = (w > .9) & (P[..., 3] < .02); idx = np.rint(S[:, own]).astype(int); B = nd.gaussian_filter(P[..., :3], (1.2, 1.2, 0)); L = np.zeros(K+(4,), 'f4'); flat = np.ravel_multi_index(idx, K)
for c in range(3): L[..., c] = np.bincount(flat, B[own][:, c], np.prod(K)).reshape(K)
L[..., 3] = np.bincount(flat, None, np.prod(K)).reshape(K); H = sum(g*nd.gaussian_filter(L, (s, s, s, 0)) for s, g in ((.6, 1), (1.5, .05), (4, .002))); M = H[..., :3]/np.maximum(H[..., 3:], 1e-9)
Z = np.stack([nd.map_coordinates(M[..., c], S, order=1, mode='nearest') for c in range(3)], -1)*np.clip((Q@Y3)/(G@Y3), .6, 1.7)[..., None]
# (the great river above and below the town: its own water, by colour, near the line where the town's water ends)
w = w[..., None]; sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); B = P[..., :3]*w+Z*(1-w); wet = P[..., 3:]*w; y = (B@Y3)[..., None]; ys = nd.gaussian_filter(y, (1.5, 1.5, 0))
# (away from the town woods are what is dark, fields what is light, each with a hue of its own round which the photograph's goes on; the nearer the town, the more it is the photograph's)
r = np.maximum(sm(5500, 12000, np.hypot(e+2300, m+800))[..., None], 1-w)*(1-wet); hue = lambda c: np.array(c, 'f4')/(np.array(c, 'f4')@Y3); fo = 1-sm(.052, .085, ys); gr = np.clip((B[..., 1:2]-.5*(B[..., :1]+B[..., 2:3]))/y*5, 0, 1)
O = y*(hue([.042, .064, .029])*fo+(1-fo)*(hue([.118, .106, .070])*(1-gr)+hue([.084, .108, .050])*gr)) + .8*(B-y)*(1-fo); O *= .70+.10*fo; O = O+(((O@Y3)[..., None])-O)*.22
y2 = y; green = np.clip((B[..., 1:2]-.5*(B[..., :1]+B[..., 2:3]))/y*9, 0, 1); I = np.maximum(y+(B-y)*(1.12+.40*green), .004)*(1-.06*green)*np.array([1.0, 1.0, .90], 'f4')**green; C = np.maximum(I*(1-r)*.94+O*r, .003)
T = np.concatenate([C, wet], -1).astype('f4'); np.save(OUT+'/around.npy', T); save('t_around', T[::2, ::2, :3]*FLAT*1.5); print('done')
