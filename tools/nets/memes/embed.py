# The meme set's picture fingerprints and its maps in 3D (tools/nets/SPEC.md, "The meme set"; part 2 of step 17).
# Run with the virtual environment of tools/nets/memes/README.md, "Setup (once)", and python3 -I (the pictures are
# untrusted files: nothing is imported from the folder they are in):
#
#   ~/memes/venv/bin/python -I tools/nets/memes/embed.py embed --images <imagesSmall.zip | folder> [--images ...]
#       --out <base> [--model openai/clip-vit-base-patch32] [--revision <commit>] [--batch 32] [--threads 2] [--seconds 540]
#     Each picture's fingerprint: CLIP ViT-B/32's image embedding (512 numbers, open weights from Hugging Face), run on
#     the CPU. Writes <base>.f32 (raw little-endian float32, one row a picture, each of length 1), <base>.ids.txt (the
#     picture's KYM id, one a line): the form tools/nets/memes/looks.mjs reads; and <base>.model.txt (the model, its
#     revision and its width). The model is taken at a fixed revision (REVISION, the one of 7 December 2026), so a later
#     change on Hugging Face never changes the numbers; its width is the model's own (projection_dim). Resumable: a run adds
#     the pictures not yet in the file and stops cleanly after --seconds (so a long run is several short ones), and refuses
#     to go on a file made with another model or revision; the pictures in the order of their ids (one that could not be
#     read is tried again by the next run, and then comes last). A picture cut short (a truncated JPEG) is read as far as it
#     goes, as a browser shows it.
#
#   ~/memes/venv/bin/python -I tools/nets/memes/embed.py umap --in <base.f32 | rows.txt> --out <base>
#       [--metric cosine] [--neighbors 15] [--min-dist 0.1] [--seed 1] [--threads 2]
#     Rows embedded in 3D by UMAP (umap-learn): a .f32 with its .ids.txt (the fingerprints), or a text file of sparse
#     rows, one a line: its key, then col:weight pairs split by spaces (the tag vectors). Writes <base>.f32 (3 numbers a
#     row) and <base>.ids.txt, in the input's order. The seed makes it repeatable (and single-threaded, as UMAP is then).
#
#   ~/memes/venv/bin/python -I tools/nets/memes/embed.py near --main <main.f32> --extra <extra.f32> --out <file.txt> [--k 5]
#     Each extra row's k nearest main rows by cosine (fingerprints, both .f32 with their .ids.txt beside them; a name given
#     without .f32 is read as <name>.f32): one line a row, its key, then key:score pairs, nearest first. No extra or no
#     main row: an empty file.
#
# Which picture: the small one (imagesSmall, 200 x 200), for every entry: it exists for all 29,612 (the full one for only
# 15,578), so the main and the extra sets are measured alike; it is KYM's square crop of the picture's middle, which is
# what CLIP looks at anyway (its input is the middle square at 224 px), so the full picture would add nothing but the time
# to decode it.
import argparse, io, os, sys, time, zipfile, re

PIC_RE = re.compile(r'(?:^|/)(\d+)\.(?:jpe?g|png|gif|webp)$', re.I)
MODEL = 'openai/clip-vit-base-patch32'
REVISION = '3d74acf9a28c67741b2f4f2ea7635f0aaf6f0268'   # (the model's main on Hugging Face, 7 December 2026)
MEAN = (0.48145466, 0.4578275, 0.40821073)   # CLIP's own normalisation (its image processor's numbers)
STD = (0.26862954, 0.26130258, 0.27577711)


def say(s):
    print(s, flush=True)


# a ZIP or a folder -> [(id, reader)] of its pictures (Mac's hidden __MACOSX entries skipped)
def pictures(paths):
    out = {}
    for p in paths:
        if os.path.isdir(p):
            for root, dirs, files in os.walk(p):
                dirs[:] = [d for d in dirs if d != '__MACOSX' and not d.startswith('.')]
                for f in files:
                    m = PIC_RE.search(f)
                    if m and not f.startswith('._'):
                        full = os.path.join(root, f)
                        out.setdefault(int(m.group(1)), (lambda full=full: open(full, 'rb').read()))
        else:
            z = zipfile.ZipFile(p)
            for n in z.namelist():
                if n.startswith('__MACOSX') or '/._' in n or n.endswith('/'):
                    continue
                m = PIC_RE.search(n)
                if m:
                    out.setdefault(int(m.group(1)), (lambda n=n, z=z: z.read(n)))
    return sorted(out.items())


# a picture -> CLIP's input: the shorter side to 224 (bicubic), the middle 224 x 224, scaled and normalised
def prep(data, np, Image):
    im = Image.open(io.BytesIO(data))
    im.draft('RGB', (448, 448))   # (a large JPEG decoded at a smaller scale: faster, the same at 224)
    im = im.convert('RGB')
    w, h = im.size
    s = 224 / min(w, h)
    im = im.resize((max(224, round(w * s)), max(224, round(h * s))), Image.BICUBIC)
    w, h = im.size
    l, t = (w - 224) // 2, (h - 224) // 2
    a = np.asarray(im.crop((l, t, l + 224, t + 224)), dtype=np.float32) / 255.0
    a = (a - np.array(MEAN, dtype=np.float32)) / np.array(STD, dtype=np.float32)
    return a.transpose(2, 0, 1)


def cmd_embed(o):
    os.environ.setdefault('HF_HOME', os.path.expanduser('~/memes/hf'))
    import numpy as np
    import torch
    from PIL import Image, ImageFile
    from transformers import CLIPModel, AutoConfig
    ImageFile.LOAD_TRUNCATED_IMAGES = True   # (a picture cut short read as far as it goes, the rest grey)
    torch.set_num_threads(o.threads)
    t0 = time.time()
    base = o.out
    o.revision = o.revision or (REVISION if o.model == MODEL else 'main')
    if o.revision == 'main':
        say(f'{o.model} at main: no fixed revision (--revision <commit> fixes it), so a later change there changes the numbers')
    f32, ids_f, model_f = base + '.f32', base + '.ids.txt', base + '.model.txt'
    os.makedirs(os.path.dirname(os.path.abspath(base)), exist_ok=True)
    # (the model's width from its own configuration, without its weights)
    dim = getattr(AutoConfig.from_pretrained(o.model, revision=o.revision), 'projection_dim', None)
    if not dim:
        sys.exit(f'{o.model}: no projection_dim in its configuration (not a CLIP model?)')
    made = f'{o.model} {o.revision} {dim}'
    done = []
    if os.path.exists(ids_f):
        done = [int(x) for x in open(ids_f).read().split()]
    # (a file made with another model, revision or width is never added to: its rows would not be alike)
    if os.path.exists(model_f):
        was = open(model_f).read().strip()
        if was != made:
            sys.exit(f'{f32} was made with {was}, not {made}: give another --out, or the same --model and --revision')
    elif done:
        say(f'{model_f}: none (a file of an earlier run): its {len(done)} rows taken as made with {made}')
    open(model_f, 'w').write(made + '\n')
    # (a run cut between writing a batch's numbers and its ids: the numbers past the ids cut back)
    if os.path.exists(f32) and os.path.getsize(f32) != len(done) * dim * 4:
        say(f'{f32}: {os.path.getsize(f32) // (dim * 4)} rows but {len(done)} ids: cut back to the ids')
        with open(f32, 'r+b') as f:
            f.truncate(len(done) * dim * 4)
    have = set(done)
    todo = [(i, r) for i, r in pictures(o.images) if i not in have]
    say(f'{len(have)} pictures done, {len(todo)} to do')
    if not todo:
        return
    model = CLIPModel.from_pretrained(o.model, revision=o.revision).eval()
    say(f'the model {o.model} at {o.revision[:12]} loaded in {time.time() - t0:.1f} s ({o.threads} threads)')
    fv, fi = open(f32, 'ab'), open(ids_f, 'a')
    n, bad, t1 = 0, [], time.time()
    try:
        for b in range(0, len(todo), o.batch):
            if time.time() - t0 > o.seconds:
                say(f'stopped after {o.seconds} s: run it again to go on')
                break
            ks, xs = [], []
            for i, r in todo[b:b + o.batch]:
                try:
                    xs.append(prep(r(), np, Image)); ks.append(i)
                except Exception as e:   # (a picture that cannot be read: said, no row)
                    bad.append(f'{i}: {e}')
            if not xs:
                continue
            with torch.inference_mode():
                y = model.get_image_features(pixel_values=torch.from_numpy(np.stack(xs)))
            if not torch.is_tensor(y):   # (newer transformers answer an output object)
                y = getattr(y, 'image_embeds', None) if getattr(y, 'image_embeds', None) is not None else y.pooler_output
            y = torch.nn.functional.normalize(y.float(), dim=-1).numpy().astype('<f4')
            fv.write(y.tobytes()); fv.flush()
            fi.write(''.join(f'{k}\n' for k in ks)); fi.flush()
            n += len(ks)
            if (b // o.batch) % 20 == 0:
                el = time.time() - t1
                say(f'  {len(have) + n} of {len(have) + len(todo)}: {1000 * el / max(1, n):.1f} ms a picture')
    finally:
        fv.close(); fi.close()
    el = time.time() - t1
    say(f'{n} pictures in {el:.1f} s ({1000 * el / max(1, n):.1f} ms a picture); {len(bad)} unreadable{": " + "; ".join(bad[:10]) if bad else ""}')
    say(f'{len(have) + n} of {len(have) + len(todo)} done; written {f32} and {ids_f}')


def read_rows(p, np):
    if not p.endswith('.f32') and os.path.exists(p + '.f32'):
        p += '.f32'   # (a base given: its .f32)
    if p.endswith('.f32'):
        keys = open(p[:-4] + '.ids.txt').read().split()
        v = np.fromfile(p, dtype='<f4')
        if not keys:
            return keys, v.reshape(0, max(1, v.size))
        return keys, v.reshape(len(keys), -1)
    import scipy.sparse as sp
    keys, rows, cols, vals = [], [], [], []
    for line in open(p, encoding='utf-8'):
        c = line.split()
        if not c:
            continue
        r = len(keys); keys.append(c[0])
        for x in c[1:]:
            a, w = x.split(':')
            rows.append(r); cols.append(int(a)); vals.append(float(w))
    return keys, sp.csr_matrix((vals, (rows, cols)), shape=(len(keys), (max(cols) + 1) if cols else 1), dtype=np.float32)


def cmd_umap(o):
    os.environ.setdefault('NUMBA_NUM_THREADS', str(o.threads))
    import warnings
    warnings.filterwarnings('ignore')   # (umap-learn's notes on the seed and on scikit-learn's renamed arguments)
    import numpy as np
    t0 = time.time()
    keys, X = read_rows(o.inp, np)
    import umap
    say(f'{len(keys)} rows of {X.shape[1]} read; UMAP ({o.metric}, {o.neighbors} neighbours, min_dist {o.min_dist}, seed {o.seed})')
    U = umap.UMAP(n_components=3, n_neighbors=o.neighbors, min_dist=o.min_dist, metric=o.metric, random_state=o.seed, low_memory=True, verbose=False)
    Y = U.fit_transform(X).astype('<f4')
    Y.tofile(o.out + '.f32')
    open(o.out + '.ids.txt', 'w').write(''.join(k + '\n' for k in keys))
    say(f'written {o.out}.f32 ({len(keys)} x 3) in {time.time() - t0:.1f} s')


def cmd_near(o):
    import numpy as np
    t0 = time.time()
    km, M = read_rows(o.main, np)
    ke, X = read_rows(o.extra, np)
    if not km or not ke:
        open(o.out, 'w').close()
        say(f'{len(ke)} extra rows, {len(km)} main rows: nothing to be near; {o.out} empty')
        return
    M = M / np.maximum(1e-9, np.linalg.norm(M, axis=1, keepdims=True)); X = X / np.maximum(1e-9, np.linalg.norm(X, axis=1, keepdims=True))
    with open(o.out, 'w') as f:
        for a in range(0, len(ke), 1024):
            S = X[a:a + 1024] @ M.T
            top = np.argsort(-S, axis=1, kind='stable')[:, :o.k]
            for r in range(S.shape[0]):
                f.write(ke[a + r] + ''.join(f' {km[j]}:{S[r, j]:.4f}' for j in top[r]) + '\n')
    say(f'{len(ke)} rows\' {o.k} nearest of {len(km)} in {time.time() - t0:.1f} s: {o.out}')


if __name__ == '__main__':
    A = argparse.ArgumentParser(description='the meme set\'s picture fingerprints and maps (tools/nets/SPEC.md, "The meme set")')
    S = A.add_subparsers(dest='cmd', required=True)
    e = S.add_parser('embed'); e.add_argument('--images', action='append', required=True); e.add_argument('--out', required=True)
    e.add_argument('--model', default=MODEL); e.add_argument('--revision', default=None); e.add_argument('--batch', type=int, default=32)
    e.add_argument('--threads', type=int, default=2); e.add_argument('--seconds', type=float, default=540)
    u = S.add_parser('umap'); u.add_argument('--in', dest='inp', required=True); u.add_argument('--out', required=True)
    u.add_argument('--metric', default='cosine'); u.add_argument('--neighbors', type=int, default=15); u.add_argument('--min-dist', dest='min_dist', type=float, default=0.1)
    u.add_argument('--seed', type=int, default=1); u.add_argument('--threads', type=int, default=2)
    nr = S.add_parser('near'); nr.add_argument('--main', required=True, help='<main.f32>'); nr.add_argument('--extra', required=True, help='<extra.f32>'); nr.add_argument('--out', required=True); nr.add_argument('--k', type=int, default=5)
    o = A.parse_args()
    {'embed': cmd_embed, 'umap': cmd_umap, 'near': cmd_near}[o.cmd](o)
