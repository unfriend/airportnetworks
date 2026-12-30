import sys, glob, re, numpy as np, geo; from PIL import Image
for z in sys.argv[1:]:
    F = [(tuple(map(int, re.findall(r'(\d+)-(\d+)-(\d+)\.jpg', f)[0])), f) for f in glob.glob(f'{geo.D}/ortho/{z}-*.jpg')]; xs = [k[1] for k, _ in F]; ys = [k[2] for k, _ in F]; x0, y0 = min(xs), min(ys); w, h = max(xs)-x0+1, max(ys)-y0+1
    m = np.lib.format.open_memmap(f'{geo.D}/m{z}.npy', 'w+', 'u1', (h*256, w*256, 3))
    for (zz, x, y), f in F: m[(y-y0)*256:(y-y0+1)*256, (x-x0)*256:(x-x0+1)*256] = np.asarray(Image.open(f).convert('RGB'))
    np.save(f'{geo.D}/m{z}o.npy', np.array([int(z), x0, y0])); print(z, m.shape)
