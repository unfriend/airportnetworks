#!/usr/bin/env python3
"""Writes ../sets/balls.js (CDK5_BALLS): every protein the CDK5 story draws (325: the centre, the four small
subnetworks' members and CDK5's 205 partners) as balls made from its residues, the way the crowd story draws its
molecules (packages/ppicell/src/data/gen_structs.py's coarse(): k-means over the alpha carbons from evenly spaced
starts), but finer: about one ball per 5 residues.

usage (from the repository root):
  python3 -I packages/cdk5/src/data/gen_balls.py <cache folder> [--check]
  then node packages/cdk5/src/test-balls.mjs

<cache folder> keeps every download (UniProt's answers, AlphaFold's API answers and models, the PDB entries); anything
missing is fetched first, so a second run with the same folder gives the same file byte for byte. --check exits 1 if
sets/balls.js is not what this would write. Needs numpy. About a minute with a full cache.

Which proteins: read from the story's own data (sets/data.js, CDK5_DATA): every protein each scene pulls into its
centre (scenes[].centre and .moved: CDK5 and its activators, the 205 partners, the NTRK2, Semaphorin, NPAS4, calpain and
Alzheimer's scenes) and every member of the four pathways (also those a scene does not draw). Each is keyed by its gene
symbol as CDK5_DATA.sym names it.

Where each shape comes from:
- Experimental, where the story depends on it (the PDB's data are public domain, CC0):
    CDK5 and CDK5R1 (p35, its part within p25): PDB 1H4L chains A and D (Tarricone et al., Mol Cell 2001), in one frame,
      so the two dock as in the crystal;
    SEMA4D and PLXNB1: PDB 3OL2 chains A and B (Janssen et al., Nature 2010), in one frame (SEMA4D's outside part bound
      to PLXNB1's first two outside domains);
    MAPT (Tau): PDB 5O3L chains A to J (Fitzpatrick et al., Nature 2017), the core of a paired helical filament from an
      Alzheimer's brain, two strands (protofilaments) of five layers each (Tau is almost all disordered: its predicted model would be cut away).
  Every modelled residue of those chains is kept (an experimental structure has no confidence to cut by).
- Every other protein: its AlphaFold DB model (CC BY 4.0; Jumper et al., Nature 2021; Varadi et al., NAR 2024), the
  human reviewed UniProt entry found by gene name (rest.uniprot.org; a few by hand, HAND below), predicted, and labelled
  so in the story. Residues AlphaFold is not confident about are cut: pLDDT below 70 (its own "confident" line); then
  runs of kept residues shorter than 10 are dropped too. A protein with fewer than 30 residues left is one plain ball
  (as large as a compact protein of its full length would be: 3.2 x length^(1/3) angstroms) and flagged.
  AlphaFold DB has no model of a canonical chain over 2,700 residues: such a protein is drawn from the longest model
  the API offers for an isoform of the same entry (said in its src and note), or is one plain ball if there is none.
  Of the 325 only SRRM2 (2,752 residues) is so: drawn from isoform 2's model (2,334 residues), mostly cut as disordered.
  `len` is always the canonical UniProt entry's length (Tau's is the 758-residue canonical isoform; its `kept` counts
  one chain's residues, the ten chains being copies of the same stretch).

The balls: k = round(kept residues / 5) (at least 1) groups of the kept alpha carbons (k-means, 30 rounds, starting from
k evenly spaced residues along the chain, as coarse()); each ball sits at its group's middle, its radius the group's
reach (the farthest alpha carbon from the middle) plus 2.4 angstroms for an atom's margin, at least 4 angstroms. Each
protein's balls are centred on the middle of its kept alpha carbons. The two docked pairs (1H4L, 3OL2) and Tau's layers
are centred on their own middles too, and carry `at`: their own middle in the pair's shared frame, so placing
partner B at (place of A) - A.at + B.at keeps the crystal's docking. Coordinates and radii in tenths of an angstrom.

The output, CDK5_BALLS (decode with the snippet in balls.js's header):
  v, about, cut {plddt, minRun, minKept, perBall}, sources, totals {proteins, residues, kept, balls, single, bySource,
  scenes {key: balls}}, p {SYMBOL: {i (index in CDK5_DATA), acc (UniProt), src ('AlphaFold v6' or 'PDB 1H4L A'), len
  (residues of the UniProt entry), kept (residues drawn), n (balls), one (1: a single plain ball), b (base64 of Int16
  little-endian x, y, z, r per ball), at ([x, y, z] in a shared frame, pairs only), frame ('1H4L' or '3OL2'), chains
  ([[chain, balls], ...] for Tau's layers), note}}
"""
import base64, gzip, json, os, re, sys, threading, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'sets', 'data.js')
OUT = os.path.join(HERE, '..', 'sets', 'balls.js')
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'}
PLDDT, MIN_RUN, MIN_KEPT, PER_BALL, MARGIN, MIN_R = 70.0, 10, 30, 5, 2.4, 4.0

# gene symbols in the authors' data that UniProt no longer files under that name: the reviewed human entry by hand
HAND = {
    'ARNTL': 'O00327',     # now BMAL1 (Aryl hydrocarbon receptor nuclear translocator-like protein 1)
    'PARK2': 'O60260',     # now PRKN (parkin)
    'HIST4H4': 'P62805',   # histone H4: every H4 gene (H4C1..H4C16, the old HIST4H4 among them) makes this one protein
    'HBA1': 'P69905',      # haemoglobin alpha: HBA1 and HBA2 make the same protein, filed under both genes
    'HIST1H1C': 'P16403',  # now H1-2 (histone H1.2)
    'H1F0': 'P07305',      # now H1-0 (histone H1.0)
    'HIST1H1E': 'P10412',  # now H1-4 (histone H1.4)
    'HIST1H1B': 'P16401',  # now H1-5 (histone H1.5)
    'C1orf61': 'Q13536',   # now filed under MIR9-1HG (protein CROC-4, the same entry)
}
# the experimental ones: symbol -> (PDB id, chains, the frame shared with a partner or None)
PDB = {
    'CDK5': ('1H4L', ['A'], '1H4L', 'Tarricone et al., Mol Cell 2001: human CDK5 with p25'),
    'CDK5R1': ('1H4L', ['D'], '1H4L', 'Tarricone et al., Mol Cell 2001: p35\'s activating part (residues 147 to 293, within p25)'),
    'SEMA4D': ('3OL2', ['A'], '3OL2', 'Janssen et al., Nature 2010: SEMA4D\'s outside part with Plexin B1'),
    'PLXNB1': ('3OL2', ['B'], '3OL2', 'Janssen et al., Nature 2010: PLXNB1\'s first two outside domains with SEMA4D'),
    'MAPT': ('5O3L', list('ABCDEFGHIJ'), None, 'Fitzpatrick et al., Nature 2017: a paired helical filament of Tau from an Alzheimer\'s brain, two strands of five layers, by cryo-EM'),
}
NOT_IN_AF = {}   # filled while running: symbol -> what was done (a chain too long for one AlphaFold model)
# the centre's proteins (the core set's structures, and p39), for the scene totals
CENTRE = ['CDK5', 'CDK5R1', 'CDK5R2', 'CAPN1', 'BDNF', 'NTRK2', 'SEMA4D', 'PLXNB1', 'NPAS4', 'MAPT']


def get(url, path, binary=False):
    """the cached copy of url, fetched once"""
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        req = urllib.request.Request(url, headers=UA)
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                body = r.read()
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise
            body = b'404'
        part = f'{path}.part{os.getpid()}.{threading.get_ident()}'
        with open(part, 'wb') as f:
            f.write(body)
        os.replace(part, path)
    with open(path, 'rb') as f:
        b = f.read()
    if b[:2] == b'\x1f\x8b':   # (some answers come gzipped)
        b = gzip.decompress(b)
    return b if binary else b.decode('utf-8')


def load_data():
    src = open(DATA, encoding='utf-8').read()
    m = re.search(r'const CDK5_DATA = (\{.*\});\s*$', src, re.S)
    return json.loads(m.group(1))


def wanted(D):
    """symbol per index, in index order; and each scene's indices"""
    sym = D['sym'].split(',')
    scenes = {}
    for s in D['scenes']:
        got = sorted(set(s['centre']) | set(s['moved']))
        if got:
            scenes[s['key']] = got
    allx = set(i for v in scenes.values() for i in v)
    for p in D['pathways'].values():
        allx |= set(p['members'])
    return sym, sorted(allx), scenes


def accession(cache, s):
    if s in HAND:
        return HAND[s], 'by hand'
    q = urllib.parse.quote(f'gene_exact:{s} AND organism_id:9606 AND reviewed:true')
    url = f'https://rest.uniprot.org/uniprotkb/search?query={q}&fields=accession,gene_primary,length&format=tsv'
    rows = [r.split('\t') for r in get(url, os.path.join(cache, 'uniprot', s + '.tsv')).strip().split('\n')[1:] if r]
    exact = [r for r in rows if r[1].upper() == s.upper()]
    if len(exact) == 1:
        return exact[0][0], 'UniProt'
    return None, f'UniProt: {len(rows)} entries, {len(exact)} with that primary name'


def af_model(cache, acc):
    """(version, [(residue number, pLDDT, x, y, z)] of the alpha carbons) or None"""
    meta = get(f'https://alphafold.ebi.ac.uk/api/prediction/{acc}', os.path.join(cache, 'afapi', acc + '.json'))
    if meta.strip() == '404':
        return None
    J = json.loads(meta)
    # the model of the whole canonical chain (AF-<accession>-F1); without one (a chain over 2,700 residues), the longest
    # model of an isoform of the same entry. (Other models the API lists, such as AF-0000000014508931 beside TYROBP's
    # own, are passed over.)
    J = [e for e in J if re.fullmatch(r'AF-' + acc + r'(-\d+)?-F\d+', e['modelEntityId'])]
    if not J:
        return None
    J.sort(key=lambda e: (e['modelEntityId'] != f'AF-{acc}-F1', -(e['sequenceEnd'] - e['sequenceStart']), e['modelEntityId']))
    e = J[0]
    url = e['pdbUrl']
    pdb = get(url, os.path.join(cache, 'afpdb', url.rsplit('/', 1)[1]))
    rows = []
    for line in pdb.split('\n'):
        if line.startswith('ATOM') and line[12:16].strip() == 'CA':
            rows.append((int(line[22:26]), float(line[60:66]), float(line[30:38]), float(line[38:46]), float(line[46:54])))
    return e['latestVersion'], e.get('sequenceStart', 1), e.get('sequenceEnd'), e['modelEntityId'], rows


def cif_ca(cache, pdbid, chains):
    """{chain: [(residue number, x, y, z)]}: alpha carbons of the first model, as gen_structs.py's atoms()"""
    txt = get(f'https://files.rcsb.org/download/{pdbid}.cif', os.path.join(cache, 'pdb', pdbid + '.cif'))
    cols, out = [], {c: {} for c in chains}
    for line in txt.split('\n'):
        if line.startswith('_atom_site.'):
            cols.append(line.split('.', 1)[1].strip())
        elif cols and line.startswith('ATOM'):
            r = line.split()
            ix = {c: i for i, c in enumerate(cols)} if not out.get('_ix') else out['_ix']
            out['_ix'] = ix
            if r[ix['pdbx_PDB_model_num']] != '1' or r[ix['label_alt_id']] not in ('.', 'A') or r[ix['label_seq_id']] == '.':
                continue
            c = r[ix['auth_asym_id']]
            if c in chains and r[ix['label_atom_id']].strip('"') == 'CA':
                seq = int(r[ix['auth_seq_id']])
                out[c].setdefault(seq, (seq, float(r[ix['Cartn_x']]), float(r[ix['Cartn_y']]), float(r[ix['Cartn_z']])))
    out.pop('_ix', None)
    return {c: [v[k] for k in sorted(v)] for c, v in out.items()}


def cut(rows):
    """the confident alpha carbons, in runs of at least MIN_RUN consecutive residues"""
    keep, run = [], []
    for r in rows + [(None, 0, 0, 0, 0)]:
        if r[0] is not None and r[1] >= PLDDT and (not run or r[0] == run[-1][0] + 1):
            run.append(r)
            continue
        if len(run) >= MIN_RUN:
            keep += run
        run = [r] if r[0] is not None and r[1] >= PLDDT else []
    return keep


def balls(P):
    """k-means of the points P (N x 3, angstroms, in chain order) into about one ball per PER_BALL"""
    N = len(P)
    k = max(1, int(round(N / PER_BALL)))
    C = P[[int(i * N / k) for i in range(k)]].copy()
    pp = (P * P).sum(1)[:, None]
    for _ in range(30):
        d = pp - 2 * P @ C.T + (C * C).sum(1)[None, :]
        g = d.argmin(1)
        cnt = np.bincount(g, minlength=k)
        S = np.zeros_like(C)
        np.add.at(S, g, P)
        nz = cnt > 0
        newC = C.copy()
        newC[nz] = S[nz] / cnt[nz, None]
        if np.array_equal(newC, C):
            break
        C = newC
    d = pp - 2 * P @ C.T + (C * C).sum(1)[None, :]
    g = d.argmin(1)
    out = []
    for j in range(k):
        m = P[g == j]
        if not len(m):
            continue
        c = m.mean(0)
        r = max(float(np.sqrt(((m - c) ** 2).sum(1)).max()) + MARGIN, MIN_R)
        out.append((c[0], c[1], c[2], r))
    return out


def pack(B, mid):
    a = np.array([[round((x - mid[0]) * 10), round((y - mid[1]) * 10), round((z - mid[2]) * 10), round(r * 10)] for x, y, z, r in B], dtype='<i2')
    return base64.b64encode(a.tobytes()).decode('ascii')


def one_ball(length):
    r = 3.2 * max(length, 1) ** (1 / 3)
    return base64.b64encode(np.array([0, 0, 0, round(r * 10)], dtype='<i2').tobytes()).decode('ascii')


def lengths(cache, acc):
    url = f'https://rest.uniprot.org/uniprotkb/{acc}?fields=accession,length,gene_primary&format=tsv'
    rows = get(url, os.path.join(cache, 'uniprot', 'acc-' + acc + '.tsv')).strip().split('\n')
    return int(rows[1].split('\t')[1])


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    cache, check = args[0], '--check' in sys.argv
    D = load_data()
    sym, idx, scenes = wanted(D)
    # the downloads first, eight at a time (the answers are cached, so the order they come in changes nothing)
    def fetch(s):
        acc = accession(cache, s)[0]
        if acc:
            lengths(cache, acc)
            if s in PDB:
                cif_ca(cache, PDB[s][0], PDB[s][1])
            else:
                af_model(cache, acc)
    with ThreadPoolExecutor(8) as ex:
        list(ex.map(fetch, [sym[i] for i in idx]))
    P, missing, hand = {}, [], []
    frames = {}
    for i in idx:
        s = sym[i]
        acc, how = accession(cache, s)
        if acc is None:
            missing.append((s, how))
            continue
        if how == 'by hand':
            hand.append(s)
        L = lengths(cache, acc)
        e = {'i': i, 'acc': acc}
        if s in PDB:
            pid, chains, frame, note = PDB[s]
            ca = cif_ca(cache, pid, chains)
            e.update(src=f"PDB {pid} {''.join(chains)}", len=L, note=note)
            pts = [np.array([p[1:] for p in ca[c]], dtype=float) for c in chains]
            allp = np.concatenate(pts)
            mid = allp.mean(0)
            B, parts = [], []
            for c, pc in zip(chains, pts):
                b = balls(pc)
                B += b
                parts.append([c, len(b)])
            e['kept'] = len(set(p[0] for c in chains for p in ca[c]))
            e['range'] = [min(p[0] for c in chains for p in ca[c]), max(p[0] for c in chains for p in ca[c])]
            if len(chains) > 1:
                e['chains'] = parts
            e['n'], e['one'], e['b'] = len(B), 0, pack(B, mid)
            if frame:
                frames.setdefault(frame, []).append((s, allp))
                e['frame'] = frame
                e['_mid'] = mid
        else:
            m = af_model(cache, acc)
            if m is None:
                NOT_IN_AF[s] = 'no AlphaFold DB model: one plain ball'
                e.update(src='none (no AlphaFold DB model)', len=L, kept=0, n=1, one=1, b=one_ball(L))
                P[s] = e
                continue
            ver, start, end, mid_id, rows = m
            e.update(src=f'AlphaFold v{ver}', len=L)
            if mid_id != f'AF-{acc}-F1':
                iso = mid_id[3:].rsplit('-F', 1)[0]
                NOT_IN_AF[s] = (f'AlphaFold DB has no model of the canonical chain ({L} residues, over its 2,700 limit): '
                                f'drawn from its model of isoform {iso} ({end - start + 1} residues, {mid_id})')
                e['src'] += f' (isoform {iso})'
                e['note'] = NOT_IN_AF[s]
            k = cut(rows)
            e['kept'] = len(k)
            if len(k) < MIN_KEPT:
                e.update(n=1, one=1, b=one_ball(L))
            else:
                pts = np.array([r[2:] for r in k], dtype=float)
                B = balls(pts)
                e.update(n=len(B), one=0, b=pack(B, pts.mean(0)))
        P[s] = e
    # the shared frames: each member's own middle from the pair's middle (tenths of an angstrom)
    for frame, mem in frames.items():
        mid = np.concatenate([a for _, a in mem]).mean(0)
        for s, a in mem:
            P[s]['at'] = [int(round(v)) for v in (P[s].pop('_mid') - mid) * 10]
    # tidy key order
    order = ['i', 'acc', 'src', 'len', 'kept', 'n', 'one', 'frame', 'at', 'range', 'chains', 'note', 'b']
    P = {s: {k: P[s][k] for k in order if k in P[s]} for s in sorted(P, key=lambda s: P[s]['i'])}
    tot_len = sum(e['len'] for s, e in P.items())
    tot_kept = sum(e['kept'] for e in P.values() if not e['one'])
    sc = {k: sum(P[sym[i]]['n'] for i in v if sym[i] in P) for k, v in scenes.items()}
    sc['centre'] = sum(P[s]['n'] for s in CENTRE if s in P)
    for k, p in D['pathways'].items():
        sc['members.' + k] = sum(P[sym[i]]['n'] for i in p['members'] if sym[i] in P)
    by = {}
    for e in P.values():
        k = 'AlphaFold' if e['src'].startswith('AlphaFold') else 'PDB' if e['src'].startswith('PDB') else 'none'
        by[k] = by.get(k, 0) + 1
    out = {
        'v': 1,
        'about': 'Each protein of the CDK5 story as balls of its residues (about one per 5): predicted shapes from the AlphaFold '
                 'Protein Structure Database (CC BY 4.0; Jumper et al., Nature 2021; Varadi et al., Nucleic Acids Res 2024), '
                 'residues it is not confident about (pLDDT below 70) cut; experimental ones from the Protein Data Bank '
                 '(1H4L, 3OL2, 5O3L)',
        'cut': {'plddt': PLDDT, 'minRun': MIN_RUN, 'minKept': MIN_KEPT, 'perBall': PER_BALL, 'margin': MARGIN},
        'totals': {'proteins': len(P), 'asked': len(idx), 'byHand': hand, 'missing': [s for s, _ in missing],
                   'residues': tot_len, 'kept': tot_kept, 'balls': sum(e['n'] for e in P.values()),
                   'single': [s for s, e in P.items() if e['one']], 'bySource': by, 'scenes': sc},
        'p': P,
    }
    js = ('// Generated by packages/cdk5/src/data/gen_balls.py from the AlphaFold Protein Structure Database (CC BY 4.0) and\n'
          '// the Protein Data Bank (public domain): never edit by hand. Regenerate: python3 -I packages/cdk5/src/data/gen_balls.py\n'
          '// <cache folder> (--check says whether this file is current), then node packages/cdk5/src/test-balls.mjs.\n'
          '// CDK5_BALLS.p[SYMBOL].b: base64 of little-endian Int16 x, y, z, r per ball, tenths of an angstrom, centred on\n'
          '// the protein\'s kept part; .at (the 1H4L and 3OL2 pairs): its middle in the pair\'s shared frame. Decode:\n'
          '//   const u8 = Uint8Array.from(atob(e.b), c => c.charCodeAt(0)), q = new Int16Array(u8.buffer); // 4 per ball\n'
          'const CDK5_BALLS = ' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n'
          "if (typeof module !== 'undefined') module.exports = CDK5_BALLS;\n")
    for s, how in missing:
        print('missing', s, how)
    for s, how in NOT_IN_AF.items():
        print('AlphaFold', s, how)
    t = out['totals']
    print(f"{t['proteins']} of {t['asked']} proteins, {len(hand)} by hand; residues {t['residues']}, kept {t['kept']}; "
          f"balls {t['balls']}; single {len(t['single'])}; {len(js) // 1024} KB")
    if check:
        same = os.path.exists(OUT) and open(OUT, encoding='utf-8').read() == js
        print('sets/balls.js is current' if same else 'sets/balls.js is out of date: run gen_balls.py')
        sys.exit(0 if same else 1)
    open(OUT, 'w', encoding='utf-8').write(js)
    print(f'wrote sets/balls.js ({len(js) // 1024} KB)')


main()
