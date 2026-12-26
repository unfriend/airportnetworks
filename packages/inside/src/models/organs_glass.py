"""What only the glass figures show: the vessels of the trunk as fine trees, the bones of the trunk as a quiet outline (both bodies). -> data/organs_glass.bin
  node tools/forms/python.mjs packages/inside/src/models/organs_glass.py
Vessels, pelvis: Human Reference Atlas, united female and male v1.10 (CC BY 4.0, HuBMAP). Ribs, spine, breastbone, collar and shoulder bones: BodyParts3D 4.0 (CC BY 4.0,
(c) The Database Center for Life Science), fitted to both by fit.json. A place of the frame all the organs are made in goes into the figure as organs.py's do."""
from organs_base import *
ART = r'aortic_arch|ascending_aorta|descending_aorta|carotid|subclavian_artery|brachiocephalic_artery|celiac|hepatic_artery|splenic_artery|mesenteric_artery|colic_artery|Drummond|sigmoid_artery|rectal_artery|iliac_artery|uterine_artery|pulmonary_(trunk|artery)'
VEIN = r'vena_cava|iliac_vein|brachiocephalic_vein|jugular|subclavian_vein|portal|hepatic_vein|splenic_vein|mesenteric_vein|colic_vein|sigmoid_vein|rectal_vein|sacral_vein|uterine_vein|pulmonary_vein|pancreaticoduodenal_vein'
NOT = r'ophthalm|opthalm|retinal|ciliary|cystic|kidney|lacent|valve|Allen'
BONES = ('rib', 'costal cartilage', 'thoracic vertebra', 'lumbar vertebra', 'sternum', 'clavicle', 'scapula')
def welded(L):
    """Pieces as one skin, corners that lie on each other made one."""
    o = []
    for _, V, T in L:
        u, i = np.unique(np.round(V * 20).astype(np.int64), axis=0, return_inverse=True); i = i.ravel(); c = np.zeros((len(u), 3)); np.add.at(c, i, V); c /= np.bincount(i)[:, None]; t = i[T]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 2] != t[:, 0])]; o.append(Mesh(c.astype(F), t))
    return o
def share(L, tris, most=.5):
    """Thinned together: each piece keeps a share by the root of its skin."""
    a = np.array([np.sqrt(np.linalg.norm(np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]), axis=1).sum()) for m in L]); a /= a.sum(); out = []
    for m, s in zip(L, a): q = simplify(m, max(24, int(tris * s))); q.normals(); out.append(q)
    return out
def placed(k, m): n = m.nrm; q = Mesh(home(k, m.pos).astype(F), m.idx, norm(home(k, m.pos + n * .5) - home(k, m.pos - n * .5)).astype(F)); q.at = m.at; return q
def build(k):
    A, B = Atlas(k), Parts3D(); out = {}; T = []
    for i, (rx, n) in enumerate(((ART, 9000), (VEIN, 8000))):
        q = share(welded(A.parts(rx, NOT)), n); m = join(q); m.set(kind=np.column_stack([np.full(len(m.pos), i)] + [np.zeros(len(m.pos))] * 3)); T.append(m)
    out['tree_' + k] = cache_order(placed(k, join(T))); q = []
    for n in BONES: q += [(p[0], boned(k, p[1]), p[2]) for p in B.parts(n)]
    q += A.parts(r'_pelvis/|sacrum|coccyx', NOT); m = join(share(welded(q), 15000)); out['bones_' + k] = cache_order(placed(k, m)); print(k, {a: len(b.idx) for a, b in out.items()}, flush=True); return out
if __name__ == '__main__':
    M = {}
    for k in 'wm': M.update(build(k))
    film(data_file(__file__, 'organs_glass'), meshes=M, meta={'from': 'Human Reference Atlas v1.10 (CC BY 4.0); BodyParts3D 4.0 (CC BY 4.0)'}, order=lambda m: m)
