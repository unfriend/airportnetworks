# The bench's top: old soapstone, rubbed smooth where hands and trays have gone, scratched, chipped, ringed by wet bottles, with violet and pink that never came out.
# All of it noise and strokes of our own; no picture of a real one goes in.
#   python3 top.py <folder>      writes top.webp (2048 x 1408 = 4.0 x 2.75 of the set's units, x from -2.0, z from -1.75; colour as the eye sees it)
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 2048, 1408
S = W / 4.0
rng = np.random.default_rng(12)

def noise(beta, lo=0, hi=1e9, stretch=1.0, seed=0):
    r = np.random.default_rng(seed)
    fy = np.fft.fftfreq(H)[:, None] * H * stretch
    fx = np.fft.rfftfreq(W)[None, :] * W
    f = np.hypot(fx, fy); f[0, 0] = 1
    a = f ** (-beta) * ((f >= lo) & (f <= hi)); a[0, 0] = 0
    n = np.fft.irfft2(a * np.exp(2j * np.pi * r.random(a.shape)) , s=(H, W))
    return n / n.std()

def px(x, z): return ((x + 2.0) * S, (z + 1.75) * S)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lin = lambda h: np.array([(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)])
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); X = xx / S - 2.0; Z = yy / S - 1.75

base = np.zeros((H, W, 3)) + lin('#5d625f')
cloud = noise(1.5, 2, seed=1); fine = noise(.7, 60, seed=2); vein = np.abs(noise(1.7, 3, stretch=.55, seed=3)); talc = noise(1.1, 14, seed=4)
base = base * (1 + .16 * cloud + .10 * talc + .07 * fine)[..., None]
v = np.exp(-(vein / .035) ** 2) * sm(-.2, 1.3, noise(1.3, 2, seed=5)); base = base * (1 - .55 * v[..., None]) + lin('#a9ada3') * (.42 * v[..., None])
grain = sm(1.6, 2.6, noise(.35, 220, seed=6)); base *= (1 - .5 * grain)[..., None]
# rubbed: lighter and grayer where the work is done, dark and oily by the machine
worn = np.exp(-(((X - .15) / 1.0) ** 2 + ((Z - .35) / .42) ** 2)); base = base * (1 + .22 * worn[..., None]) + .012 * worn[..., None]
oil = np.exp(-(((X + .42) / .62) ** 2 + ((Z + .30) / .55) ** 2)) * sm(-.9, 1.1, noise(1.6, 3, seed=7)); base *= (1 - .55 * oil)[..., None] * np.array([1.03, 1, .93])

def layer(draw, blur=0, scale=2):
    im = Image.new('L', (W * scale, H * scale), 0); draw(ImageDraw.Draw(im), scale); im = im.resize((W, H), Image.LANCZOS)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(im, np.float32) / 255

# scratches: long straight ones from trays and knives, bundles from scouring, short nicks
def scratches(d, k):
    for _ in range(260):
        x, z = rng.uniform(-2, 2), rng.uniform(-1.4, 1.0); a = rng.normal(0, .5) + (0 if rng.random() < .7 else 1.4); l = rng.exponential(.14) + .02; b = rng.normal(0, .25)
        P = [px(x + np.cos(a + b * t) * l * t, z + np.sin(a + b * t) * l * t) for t in np.linspace(0, 1, 9)]; d.line([(p[0] * k, p[1] * k) for p in P], fill=int(rng.uniform(50, 200)), width=1 if rng.random() < .8 else 2)
    for _ in range(46):
        x, z = rng.normal(.2, .8), rng.normal(.3, .4); a = rng.uniform(0, 3.14); c = rng.uniform(.5, 3) * (1 if rng.random() < .5 else -1)
        for i in range(int(rng.uniform(6, 22))):
            o = rng.normal(0, .018); l = rng.uniform(.03, .16); s = rng.uniform(0, .05); P = []
            for t in np.linspace(0, 1, 8):
                q = a + c * (t * l + s); P.append(px(x + np.cos(a) * (t * l + s) - np.sin(q) * (o + c * (t * l) ** 2), z + np.sin(a) * (t * l + s) + np.cos(q) * (o + c * (t * l) ** 2)))
            d.line([(p[0] * k, p[1] * k) for p in P], fill=int(rng.uniform(25, 100)), width=1)
sc = layer(scratches); base = base * (1 + .55 * sc[..., None]) + .035 * sc[..., None]
nick = sm(3.0, 3.6, noise(.6, 60, 320, seed=8)); base = base * (1 - .5 * nick[..., None]) + lin('#8d918a') * (.35 * np.roll(nick, 2, 0)[..., None])

def ring(x, z, r, col, much, wob=.02, w=.0035, fill=.12, seed=0, tail=0):
    global base
    a = np.arctan2(Z - z, X - x); r0 = np.hypot(X - x, Z - z); g = np.random.default_rng(seed); q = sum(g.normal(0, wob / k) * np.sin(k * a + g.uniform(0, 6.28)) for k in range(1, 7)) * r
    d = r0 - r - q; br = .35 + .65 * sm(-.4, .9, sum(g.normal(0, 1) * np.sin(k * a + g.uniform(0, 6.28)) for k in range(1, 5)) * .5)
    m = np.exp(-(d / w) ** 2) * br + .30 * np.exp(-(np.maximum(-d, 0) / (w * 5)) ** 1.0) * (d < 0) * br + fill * sm(.004, -.010, d) * (.7 + .3 * np.clip(talc, -1, 1))
    m = np.clip(m * much, 0, .92)[..., None]; base = base * (1 - m) + base * lin(col) / max(lin(col).max(), .05) * m * .9

VI, PK = '#5a4fc0', '#e0567c'
for i, (x, z, r, c, m) in enumerate([(.58, -.20, .118, VI, .95), (.64, -.09, .118, VI, .55), (1.20, -.18, .118, PK, .85), (1.32, .22, .115, PK, .5), (.40, .02, .05, VI, .8), (-1.22, -.28, .10, '#b8a080', .5), (-1.0, .62, .085, '#b8a080', .6), (1.52, .62, .12, '#b8a080', .45), (.02, .86, .07, '#c9c0a8', .4), (1.62, -.30, .16, VI, .35)]): ring(x, z, r, c, m, seed=20 + i)
# drops and a run of dye that somebody wiped
def drops(c, n, cx, cz, s, seed):
    global base
    g = np.random.default_rng(seed)
    for i in range(n):
        x, z, r = g.normal(cx, s), g.normal(cz, s * .8), g.exponential(.008) + .003; ring(x, z, r, c, g.uniform(.4, 1), wob=.06, w=.0018, fill=.55, seed=seed * 100 + i)
drops(VI, 34, .55, .10, .16, 3); drops(PK, 30, 1.22, .10, .15, 4); drops(VI, 9, .1, .75, .3, 5)
wipe = np.exp(-(((X - .50) + .5 * (Z - .55)) / .16) ** 2 - ((Z - .62) / .13) ** 2) * sm(-.5, 1.6, noise(1.1, 10, stretch=.18, seed=9)); base = base * (1 - .6 * wipe[..., None]) + base * lin(VI) / lin(VI).max() * .6 * wipe[..., None]
burn = np.exp(-(((X + 1.45) / .12) ** 2 + ((Z + .15) / .09) ** 2) ** 2) * (.7 + .3 * np.clip(talc, -1, 1)); base = base * (1 - .75 * burn[..., None])

out = np.clip(base, 0, 1) ** (1 / 2.2) * 255
Image.fromarray(out.astype(np.uint8)).save(os.path.join(sys.argv[1], 'top.webp'), quality=74, method=6)
print('top.webp', os.path.getsize(os.path.join(sys.argv[1], 'top.webp')) // 1024, 'kB')
