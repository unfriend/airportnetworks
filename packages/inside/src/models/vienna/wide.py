# what a photograph sees of the land where a headset's seat hangs at 15 to 60 km (south-west of the town), finer than clear.bin has it: not its colours but how much lighter, darker, greener each place is than
# what lies 150 m round about (evening.wide: half is "the same", the square of twice the value is the factor). Laid over clear.bin's own colours it needs no matching, and no join can be seen.
#   python3 fetch.py ortho 12 -75000 -75000 31000 31000; python3 mosaic.py 12; python3 wide.py; then pack.py (it goes into around.bin). basemap.at's orthophoto, CC BY 4.0
import numpy as np, geo; from scipy import ndimage as nd
CE, CN, HALF, BEND, SIZE, N = -22000., -22000., 52000., 1., 1408, 2
def back(w): t = (w-.5)*2/(1+BEND); return np.sign(t)*abs(t)/(1-BEND*abs(t))*HALF   # w = .5 + .5 (1 + bend) g / (1 + bend |g|)
if __name__ == '__main__':
    m = np.load(f'{geo.D}/m12.npy', mmap_mode='r'); zz, x0, y0 = np.load(f'{geo.D}/m12o.npy'); k = 2.**zz*256; a = (np.arange(SIZE*N)+.5)/SIZE/N; e = back(a)+CE; n = CN-back(a)   # (Mercator: a column is a length, a row a width)
    x = (geo.LON+e/geo.KX+180)/360*k-x0*256-.5; y = (1-np.arcsinh(np.tan(np.radians(geo.LAT+n/geo.KY)))/np.pi)/2*k-y0*256-.5; O = np.zeros((SIZE, SIZE, 3), 'f4'); bad = None; Y = None
    for c in (1, 0, 2):
        C = (np.asarray(m[..., c]).astype('f4')/255)**2.2
        if bad is None: blank = nd.uniform_filter(((C > .985) | (C < 1e-4)).astype('f4'), 25) > .9; bad = nd.gaussian_filter(nd.maximum_filter(blank, 25).astype('f4'), 12); bad = np.clip(1-bad*1.5, 0, 1); del blank
        D = (C+.004)/(nd.gaussian_filter(C, 6)+.004); del C; D = 1+(np.clip(D, .2, 3.2)-1)*bad; q = nd.map_coordinates(D, np.meshgrid(y, x, indexing='ij'), order=1, mode='nearest', output='f4') if N == 1 else None
        if q is None:
            q = np.zeros((SIZE*N, SIZE*N), 'f4')
            for j in range(0, SIZE*N, 256): q[j:j+256] = nd.map_coordinates(D, np.meshgrid(y[j:j+256], x, indexing='ij'), order=1, mode='nearest', output='f4')
        del D; O[..., c] = q.reshape(SIZE, N, SIZE, N).mean((1, 3)); del q
    L = O@np.array([.3, .59, .11], 'f4'); O = L[..., None]+(O-L[..., None])*.6; np.save(f'{geo.D}/around/wide.npy', np.sqrt(np.clip(O, 0, 4))*.5); print('wide', O.mean((0, 1)), O.std((0, 1)))
