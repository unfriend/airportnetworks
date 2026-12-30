# our meadow in the city's own picture of the park (lawn.mjs has photographed it): its colour in the light the picture is finished in, soft-edged as the story lets the real park end there
import numpy as np, geo; import scipy.ndimage as nd; from relight import WARM, COOL, KS, KA, FLAT; import math
def on(R, sat):   # R: park.real, finished light; sat: the grade pack.py gives it (taken out here beforehand)
    r = lambda i: np.fromfile(f'{geo.D}/lawn/lawn{i}.rgba', 'u1').reshape(R.shape[0], R.shape[1], 4)[::-1].astype('f4')/255
    c = r(0)[..., :3]**2; s = r(1)[..., :1]; k = 1-r(1)[..., 1:2]; k = k*k*(3-2*k)
    # (the park's own ground is painted lighter than a photograph of Vienna has its grass, and yellower: brought to what one sees of it from 300 m, measured there)
    m = c*(KS*math.sin(math.radians(22))*WARM*s+KA*COOL)/FLAT*np.array([.365, .415, .44], 'f4'); y = (m@np.array([.3, .59, .11], 'f4'))[..., None]; m = np.maximum(y+(m-y)/sat, 0)
    # (from two kilometres one flat olive with a scalloped rim was a blot of paint: the wood's own trees stand out into it, fewer and fewer over fifty metres; the grass is the photograph's green where it is moist and
    # straw where it is dry, in patches of twenty to a hundred and fifty metres and in the mowers' lanes)
    G = np.random.default_rng(9); n = lambda q: (lambda z: (z-z.mean())/z.std())(nd.gaussian_filter(G.standard_normal(k.shape[:2]), q, mode='wrap')); PX = 1640/R.shape[1]; d = nd.distance_transform_edt(k[..., 0] > .5)*PX
    P = R[..., :3]; yR = P@np.array([.3, .59, .11], 'f4'); wood = nd.gaussian_filter(((P[..., 1] > 1.12*P[..., 0]) & (P[..., 1] > 1.2*P[..., 2]) & (yR < .075)).astype('f4'), .7); in_ = np.clip((d-8)/52+.34*n(4/PX)*np.clip(d/12, 0, 1), 0, 1); k = k*(1-nd.gaussian_filter((nd.gaussian_filter(wood*(1-in_)*(d < 75), 1.2) > .34).astype('f4'), .6))[..., None]
    y = (m@np.array([.3, .59, .11], 'f4'))[..., None]; dry = np.clip(.5+.22*n(46/PX)+.22*n(15/PX)+.10*n(4/PX), 0, 1)[..., None]; j, i = np.indices(k.shape[:2])*PX; lane = np.sin((i*.86+j*.51)/3.4+1.2*n(30/PX))[..., None]*np.clip(n(60/PX)[..., None], 0, 1)
    m = y*(np.array([.70, 1.12, .60], 'f4')*(1-dry)*.86+np.array([.93, 1.05, .56], 'f4')*dry*1.24)*(1+.05*lane)*(1+.07*n(3/PX))[..., None]
    R = R.copy(); print('meadow', m[k[..., 0] > .9].mean(0), 'park', R[..., :3][k[..., 0] < .1].mean(0)); R[..., :3] = R[..., :3]*(1-k)+m*k; return R
