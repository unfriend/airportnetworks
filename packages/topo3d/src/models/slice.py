"""The healthy tile, 640 um of a slide (data/slice.bin): a stained slice painted from where its 945 cells sit, and those places.
usage: python slice.py <data.json> <out.bin>
"""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import kit as Q, land as L, paint

if __name__ == '__main__':
    D = json.load(open(sys.argv[1])); t = D['tile']; a, b, s = t['patch']; side = 2 * a + s; S = paint.Section(t); A, _, full = S.paint(0, 0, side, int(os.environ.get('PX', 2048)))
    p = np.stack([t['x'], t['y'], np.asarray(t['type'], float)], 1).astype(np.float32)
    Q.pack(sys.argv[2], {}, extra={'side': side, 'patch': [a, b, s], 'margin': L.MARGIN}, more={'cell': p, 'pic': L.picture(A, dict(quality=88, method=6))})
