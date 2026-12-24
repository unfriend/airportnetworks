"""The places round the wearer, painted (scenes.py says what stands there, trace.py lights it) and written for models/place.mjs:
  python place.py <work> [body library lab water wood] [--w 2560] [--spp 12] [--turns 4]      python place.py <work> --pack
into <work> (any folder outside the tree): <name>.npz with the light (linear), the distance and the surface of every direction, and <name>.png to
look at. The full size takes some ten minutes a place on four cores (stopped or over five minutes, the same command goes on); --w 640 a few seconds."""
import os, sys, time
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace, scenes, shell, wood
scenes.SCENES['wood'] = wood.scene; scenes.SCENES['woods'] = lambda: wood.scene(True)   # (woods: with the near trees, to look at)


def curve(c): q = 6.2 * c; return c * (q + .5) / (c * (q + 1.7) + .06)   # (the app's own finishing line: sets/look.js, fxCurve)


def paint(name, w, spp, turns=1, raw=None):
    """turns: painted so many times over and the mean taken; each turn is kept in `raw`, so that a long picture may be made in several goes"""
    t = time.time()
    if name == 'water': return tuple(x.astype(np.float32) for x in scenes.water(trace.dirs(w, w // 2)[0]))
    s = scenes.SCENES[name](); print(name, len(s['F']), 'triangles', f'{time.time() - t:.0f} s', flush=True); got = []; k = 0
    while k < turns:
        f = raw and f'{raw}.{w}.{spp}.{k}.npz'; k += 1
        if f and os.path.exists(f): z = np.load(f); got.append([z[q] for q in 'LDNA']); continue
        if time.time() - t > 300: print('  more to do: the same again'); return None
        r = trace.render(s['V'], s['F'], s['NV'], s['C'], s['UV'], s['mat'], s['mats'], s['tex'], s['lights'], s.get('haze', 0), s.get('hcol', (1, 1, 1)), s.get('amb', (0, 0, 0)), w, w // 2, spp, s.get('bounces', 3), k); got.append(r); print(f'  turn {k}: {time.time() - t:.0f} s', flush=True)
        if f and turns > 1: np.savez(f, **dict(zip('LDNA', [x.astype(np.float16) if i != 1 else x for i, x in enumerate(r)])))
    L, D, N, A = (np.mean([g[i] for g in got], 0, dtype=np.float32) for i in range(4))
    L = trace.smooth(L, D, N, A, own=s.get('own', True)) * s.get('expose', 1.)
    air = wood.air if name[:4] == 'wood' else scenes.body_air if name == 'body' else None
    return (air(L, D, trace.dirs(w, w // 2)[0]) if air else L), D, N


def pack(out, names, size=2048):
    """what models/place.mjs puts in the app's file: the picture (square root of the light, webp), the shell, the nine numbers"""
    import json
    info = {}
    for n, (q, tris) in names.items():
        z = np.load(os.path.join(out, n + '.npz')); L, D = np.maximum(z['L'], 0) * np.array(GRADE.get(n, (1, 1, 1))), z['D']; top = float(np.percentile(L.max(-1), 99.8)) * 1.15; v = np.sqrt(np.clip(L / top, 0, None)); v = np.where(v > .8, .8 + .2 * np.tanh((v - .8) / .2), v)
        im = Image.fromarray((np.clip(v, 0, 1) * 255 + np.random.default_rng(1).random(v.shape)).clip(0, 255).astype(np.uint8)); im = im if n != 'water' or im.width <= 1024 else im.resize((1024, 512), Image.LANCZOS); im.save(os.path.join(out, n + '.webp'), quality=q, method=6)
        P, F = shell.shell(D, tris); np.round(P * 1000).clip(-32767, 32767).astype('<i2').tofile(os.path.join(out, n + '.pos')); F.astype('<u2').tofile(os.path.join(out, n + '.idx'))
        info[n] = dict(top=round(top, 5), sh=[[round(float(x), 6) for x in r] for r in shell.nine(L)], points=len(P), tris=len(F)); print(n, info[n]['top'], len(P), 'points', len(F), 'triangles', os.path.getsize(os.path.join(out, n + '.webp')) // 1024, 'kB')
    json.dump(info, open(os.path.join(out, 'place.json'), 'w'))


GRADE = dict(body=(.86, 1.16, 1.50))   # (rose, not brick)
PACK = dict(water=(72, 2300), body=(62, 2900), lab=(66, 2900), library=(62, 2900), wood=(60, 2900))   # the picture's quality, the shell's triangles
if __name__ == '__main__':
    a = sys.argv[1:]; w = int(a[a.index('--w') + 1]) if '--w' in a else 2048; spp = int(a[a.index('--spp') + 1]) if '--spp' in a else 16; turns = int(a[a.index('--turns') + 1]) if '--turns' in a else 1
    out = a[0]; names = [x for x in a[1:] if x in scenes.SCENES] or ([] if '--pack' in a else list(scenes.SCENES))
    for n in names:
        r = paint(n, w, spp, turns, os.path.join(out, n + '.raw'))
        if r is None: continue
        L, D, N = r; np.savez(os.path.join(out, n + '.npz'), L=L.astype(np.float32), D=D.astype(np.float32), N=N.astype(np.float32))
        Image.fromarray((np.clip(curve(np.maximum(L, 0)), 0, 1) * 255).astype(np.uint8)).save(os.path.join(out, n + '.png')); print('  mean', L.mean((0, 1)).round(4), 'top', np.percentile(L, 99).round(3), flush=True)
    if '--pack' in a: pack(out, PACK)
