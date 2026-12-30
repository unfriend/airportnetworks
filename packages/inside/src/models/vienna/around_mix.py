# the last step of around_pic.py: the baked middle with the photograph's flights evened in it too, and round it the land as land.py paints it. (alpha: water)
#   python3 evened.py 12 13; python3 around_mix.py; python3 wide.py
from around_pic import *
import land; from land import Y3, sm, WATER
P = np.zeros((SIZE, SIZE, 5), 'f4')
for f in glob.glob(OUT+'/r_*.npz'): d = np.load(f); j, i = d['at']; o = d['o']; P[j:j+o.shape[0], i:i+o.shape[1]] += o
a = (np.arange(SIZE)+.5)/SIZE; e, m = np.meshgrid(back(a).astype('f4')+CE, back(a).astype('f4')-CN); m = -m
te, tn = geo.warp('theirs', e, m); la, lo = geo.ll(te, tn); Q, ok = land.clean(13, la, lo); print('photo', ok.mean()); C, wood, town = land.evening(Q, 1.2)
k = np.clip(P[..., 4:]/(N*N), 0, 1); far = np.minimum.reduce([e+13800, 9800-e, m+13800, 9800-m]); k = k*np.clip(far/1500, 0, 1)[..., None]; P = P[..., :4]/np.maximum(P[..., 4:], 1); B = P[..., :3]*land.factor(la, lo); D = np.hypot(e+600, m+500)
own = (k[..., 0] > .95) & (P[..., 3] < .02) & (D > 4500) & (D < 8500); f = np.median(B[own]@Y3)/np.median(C[own]@Y3); print('the middle against the land round it', f, 'towns', np.median(B[own & (town > .8)]@Y3)/np.median(C[own & (town > .8)]@Y3), 'woods', np.median(B[own & (wood > .8)]@Y3)/np.median(C[own & (wood > .8)]@Y3))
# (within the town the relit streets and roofs; from its suburbs on, and wherever a wood stands two kilometres off, the land's own colours)
s = np.maximum(sm(4200, 8800, D), .85*nd.gaussian_filter(wood, 2)*sm(1900, 3400, D))[..., None]; s = np.maximum(s, 1-k); y = (B@Y3)[..., None]; green = np.clip((B[..., 1:2]-.5*(B[..., :1]+B[..., 2:3]))/np.maximum(y, 1e-3)*9, 0, 1); ys = nd.gaussian_filter(y, (1.5, 1.5, 0))
I = np.maximum(y+(B-y)*(1.05+.40*green), .004)*(1-.06*green)*np.array([1.0, 1.0, .90], 'f4')**green*np.array([.97, 1., 1.05], 'f4')*1.04
up = land.wet(13, la, lo)*sm(8300, 8900, D); w = np.maximum(P[..., 3]*(k[..., 0] > .02), up)[..., None]; inner = P[..., :3]*(P[..., 3:] > .3)+WATER*(P[..., 3:] <= .3)
O = I*(1-s)+C*s; O = O*(1-w)+np.where(up[..., None] > .02, WATER, inner)*w; T = np.concatenate([np.maximum(O, .003), w], -1).astype('f4'); np.save(OUT+'/around.npy', T); save('t_around', T[::2, ::2, :3]*FLAT*1.5); print('done')
