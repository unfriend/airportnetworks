# NO LONGER USED (29 December 2026): see vienna/clouds.py
# The two pictures the clouds' places are read from (clouds.mjs), out of this package's own data as plain bytes: python3 -I packages/inside/src/models/clouds.py packages/inside/data <folder>
import gzip, io, os, sys
from PIL import Image
data, out = sys.argv[1], sys.argv[2]
def pics(name):
    d = open(os.path.join(data, name), 'rb').read(); d = gzip.decompress(d) if d[:2] == b'\x1f\x8b' else d; i, L = 0, []
    while (i := d.find(b'RIFF', i)) >= 0:
        n = int.from_bytes(d[i + 4:i + 8], 'little') + 8; L.append(Image.open(io.BytesIO(d[i:i + n])).convert('RGB')); i += n
    return L
w, c = pics('weather.bin'), pics('clear.bin')
rgb, num = [p for p in w if p.size == (1024, 1024)]; fine = max(c, key=lambda p: p.size[0])
a = Image.merge('RGBA', (*rgb.split(), num.split()[0])); open(os.path.join(out, 'clouds.rgba'), 'wb').write(a.tobytes()); open(os.path.join(out, 'cover.%dx%d' % fine.size), 'wb').write(fine.split()[1].tobytes()); print(a.size, fine.size)
