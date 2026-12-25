# The cat's voice: cuts single meows out of two recordings and packs them into ../sounds.js (between its two marks), eight
# bits a sample (mu-law), 24 kHz, one channel. Both recordings are CC0 (NOTICE.md): "Cat Meows 7x" by Kinoton
# (freesound.org/s/584895) and "cat meowing D100 AB.wav" by Archos (freesound.org/s/488750).
# Usage: python3 voice.py <folder with 584895.f32 and 488750.f32>   (ffmpeg -i x.mp3 -ac 1 -ar 24000 -f f32le x.f32)
import base64, os, sys
import numpy as np
SR = 24000
CUTS = [('meow1', '584895', 0.43, 1.06), ('meow2', '584895', 2.21, 2.83), ('meow3', '584895', 5.98, 6.67), ('meow4', '584895', 7.90, 8.60), ('meow5', '584895', 9.85, 10.57),
        ('mew1', '488750', 0.95, 1.36), ('mew2', '488750', 1.83, 2.33), ('mew3', '488750', 2.97, 3.47)]

def pack(x):
    y = np.sign(x) * np.log1p(255 * np.abs(x)) / np.log(256); b = np.clip(np.round((y + 1) * 127.5), 0, 255).astype(np.uint8)
    z = b / 127.5 - 1; return b.tobytes(), np.sign(z) * (np.power(256, np.abs(z)) - 1) / 255

def main():
    src, lines = sys.argv[1], []
    for name, f, a, b in CUTS:
        x = np.fromfile(os.path.join(src, f + '.f32'), np.float32)[int(a * SR):int(b * SR)].astype(float)
        n, m = int(0.008 * SR), int(0.05 * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 2; x *= 0.9 / np.abs(x).max()
        d, y = pack(x); e = 10 * np.log10(np.mean(x ** 2) / np.mean((x - y) ** 2))
        lines.append("    %s: '%s'," % (name, base64.b64encode(d).decode())); print('%s %.2f s, %d B, noise %.0f dB under it' % (name, len(x) / SR, len(d), e))
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds.js'); s = open(p, encoding='utf8').read()
    i, j = s.index('    // <voice>'), s.index('    // </voice>'); i = s.index('\n', i) + 1
    open(p, 'w', encoding='utf8', newline='\n').write(s[:i] + '\n'.join(lines) + '\n' + s[j:])
main()
