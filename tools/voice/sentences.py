"""Where each sentence begins in a spoken line: stdin a JSON list of { file, parts }, stdout a JSON list of lists of seconds, one a part (tools/story/score.mjs --speak calls it).
parts: the sentences as the script counts them (tools/story/script.mjs, sentences), each as the voice was given it: the one count, so nothing is split here.
A sentence ends in a pause of the voice: of the quiet stretches, those nearest to where the letters say it should be, the longer the better."""
import json, sys
import numpy as np, soundfile as sf

def starts(file, parts):
    x, sr = sf.read(file)
    if x.ndim > 1: x = x[:, 0]
    n = len(parts); h = int(.01 * sr); e = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h)]); quiet = e < max(.004, .035 * np.percentile(e, 95))
    gaps = []; i = 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            if j - i >= 7 and i > 5 and j < len(quiet) - 5: gaps.append((i * .01, j * .01))
            i = j
        else: i += 1
    first = next((k for k in range(len(quiet)) if not quiet[k]), 0) * .01; last = (len(quiet) - next((k for k in range(len(quiet)) if not quiet[::-1][k]), 0)) * .01
    out = [round(first, 2)]; c = np.cumsum([len(p) + 6 for p in parts]); left = gaps[:]
    for k in range(n - 1):
        want = first + (last - first) * c[k] / c[-1]; g = [q for q in left if q[0] > out[-1] + .15]
        if not g: out.append(round(want, 2)); continue
        b = min(g, key=lambda q: abs((q[0] + q[1]) / 2 - want) - 2.2 * (q[1] - q[0])); out.append(round(b[1], 2)); left = [q for q in left if q[0] > b[0]]
    return out

print(json.dumps([starts(q['file'], q['parts']) for q in json.load(sys.stdin)]))
