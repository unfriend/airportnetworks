"""The finer vessels of the brain's skin behind the cut, as bodies (the way down the brain: src/notes/br_fold.md): the very ones the skin's picture has there (br_skin.py, pial: the trees between the larger vessels),
half sunk in the skin, so that one sees over the cut's edge that they lie on it and run back over the fold. Drawn by us after photographs of cortex in open surgery, not measured.
python br_skin.py grow; python br_pia.py   -> data/br_pia.bin. Micrometres, the block's frame (br_grow.py); the set lays them in units of 12.5, since a line's radius is told up to 12 of its own units (sets/br.js, lines)."""
from br_skin import *
WIDE, BACK, EDGE = 8.2, 9.5, -.124   # (how far to both sides of SITE and how far behind the cut they are bodies, and where the skin ends at the cut: sets/br_fold.js, uLip; millimetres)
def make():
    x, h, g = ground(); all_ = pial(); P, Q = [(PL[k][0], PL[k][1], PL[k][2] * 1.06) for k in 'PQ']; O_, P_ = all_['O'], all_['P']; out = []
    for vein, T in ((0, flat_tree(P, .42, 1.9, O_[0], .034, .09, 3, parts=True)), (1, flat_tree(P, .5, 3.0, O_[1], .05, .14, 4, parts=True)), (0, flat_tree(Q, .13, .62, P_[0], .013, .035, 5, parts=True)), (1, flat_tree(Q, .16, .95, P_[1], .019, .05, 6, parts=True))):
        for q in T:
            q = np.asarray(q, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]; n = max(4, int(L[-1] / (.11 if q[:, 2].max() < .04 else .2))); t = np.linspace(0, L[-1], n); q = np.stack([np.interp(t, L, q[:, i]) for i in range(3)], 1); k = (np.abs(q[:, 0]) < WIDE) & (q[:, 1] > -BACK) & (q[:, 1] < EDGE); e = np.flatnonzero(np.diff(np.r_[False, k, False].astype(int)))
            for a, b in zip(e[::2], e[1::2]):
                if b - a < 4: continue
                L_ = q[a:b]   # (cut through at the skin's edge: each ends there in a flat round face)
                for at, end in ((a - 1, 0), (b, 1)):
                    if 0 <= at < n and q[at, 1] >= EDGE: i = -1 if end else 0; f = (EDGE - L_[i, 1]) / (q[at, 1] - L_[i, 1]); c = L_[i] + f * (q[at] - L_[i]); d = (q[at] - L_[i])[:2]; d = d / max(np.hypot(*d), 1e-9); cap = np.r_[c[:2] + d * .013, .001]; L_ = np.r_[L_, [c, cap]] if end else np.r_[[cap, c], L_]
                out.append((L_, vein))
    return out, h
if __name__ == '__main__':
    out, h = make(); P, R, C, S = [], [], [], []; r = rng(3); art, ven = lin('#8f2018'), lin('#5a3550')
    for q, vein in out:
        far = S_(BACK * .55, BACK, -q[:, 1].mean()); rad = q[:, 2] * 1000 * (1.05 if vein else .95); rad = np.where(q[:, 2] < .0011, .1, np.maximum(rad, 4.)) * (1 - .3 * far); y = told(q[:, 0], q[:, 1]); y = ndimage.gaussian_filter1d(y, 1., mode='nearest'); p = lift(q[:, 0], q[:, 1], y) * 1000; n = norm(p - CEN * 1000); P.append(p + n * (rad * (.05 if vein else .25))[:, None]); R.append(rad); big = q[:, 2].max(); C.append(((ven if vein else art) * (1 - .0 * big) + (.10 if big < .03 else 0) * lin('#c98a80')) * r.uniform(.8, 1.15)); S.append(6 if big > .05 else 5 if big > .03 else 4)
    dd = np.concatenate([np.diff(a, axis=0, prepend=np.zeros((1, 3), a.dtype)) for a in (np.round(p).astype(np.int32) for p in P)]); assert np.abs(dd).max() < 32767
    say('vessels', len(P), 'points', sum(map(len, P)), 'triangles', sum((len(p) - 1) * s * 2 for p, s in zip(P, S)))
    film(os.path.join(HERE, '..', '..', 'data', 'br_pia.bin'), arrays=dict(p=dd.astype(np.int16).T.ravel(), r=np.clip(np.round(np.sqrt(np.concatenate(R) / 150) * 255), 1, 255).astype(np.uint8), n=np.array([len(p) for p in P], np.uint16), s=np.array(S, np.uint8), c=np.clip(np.sqrt(np.array(C)) * 255 + .5, 0, 255).astype(np.uint8).ravel()), meta=dict(unit=12.5))
