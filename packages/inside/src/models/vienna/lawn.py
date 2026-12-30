# our meadow in the city's own picture of the park (lawn.mjs has photographed it): its colour in the light the picture is finished in, soft-edged as the story lets the real park end there
import numpy as np, geo; from relight import WARM, COOL, KS, KA, FLAT; import math
def on(R, sat):   # R: park.real, finished light; sat: the grade pack.py gives it (taken out here beforehand)
    r = lambda i: np.fromfile(f'{geo.D}/lawn/lawn{i}.rgba', 'u1').reshape(R.shape[0], R.shape[1], 4)[::-1].astype('f4')/255
    c = r(0)[..., :3]**2; s = r(1)[..., :1]; k = 1-r(1)[..., 1:2]; k = k*k*(3-2*k)
    # (the park's own ground is painted lighter than a photograph of Vienna has its grass, and yellower: brought to what one sees of it from 300 m, measured there)
    m = c*(KS*math.sin(math.radians(22))*WARM*s+KA*COOL)/FLAT*np.array([.365, .415, .44], 'f4'); y = (m@np.array([.3, .59, .11], 'f4'))[..., None]; m = np.maximum(y+(m-y)/sat, 0)
    R = R.copy(); print('meadow', m[k[..., 0] > .9].mean(0), 'park', R[..., :3][k[..., 0] < .1].mean(0)); R[..., :3] = R[..., :3]*(1-k)+m*k; return R
