"""The living globe's maps, step 4: the faces as pictures (AVIF 4:4:4), beside the story. usage: python3 encode.py <work folder> <maps folder> [only these, such as sky,comm]"""
import sys, os
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
OUT, TO = sys.argv[1], sys.argv[2]
def one(a):
    name, f, F, q = a; im = Image.fromarray(np.load(f'{OUT}/{name}.npy', mmap_mode='r')[f])
    if im.width != F: im = im.resize((F, F), Image.BOX)
    p = f'{TO}/{name}{F}-{f}.avif'; im.save(p + '.part', format='AVIF', quality=q, subsampling='4:4:4', speed=6); os.replace(p + '.part', p); return p, os.path.getsize(p)      # (whole or not at all)
if __name__ == '__main__':
    jobs = [(n, f, F, q) for n, q in (('col', 86), ('dat', 92), ('sky', 86)) for F in (2048, 1024) for f in range(6)] + [(n, f, 256, 90) for n in ('flow', 'comm') for f in range(6)]
    if len(sys.argv) > 3: jobs = [j for j in jobs if j[0] in sys.argv[3].split(',')]
    with ProcessPoolExecutor(4) as ex: r = list(ex.map(one, jobs))
    s = {}
    for p, n in r: k = os.path.basename(p).split('-')[0]; s[k] = s.get(k, 0) + n
    print({k: round(v / 1e6, 2) for k, v in s.items()}, round(sum(s.values()) / 1e6, 1), 'MB')
