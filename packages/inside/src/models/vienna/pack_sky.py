# weather.bin: our tile of clouds and the cover in the old one's place, the sky as it was; clouds.bin: where the sheet has squares
import sys, gzip, json, struct, numpy as np, io; from PIL import Image; import pack
old, out, q, qa, qc = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]); d = gzip.decompress(open(old, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; H = json.loads(d[8:8+n]); base = 8+n+((4-(8+n) % 4) % 4); m = H['maps']['evening.sky']
sky = {k: (d[base+v[0]:base+v[0]+v[1]] if isinstance(v, list) else v) for k, v in m.items()}; assert sky['col'][:4] == b'RIFF' and sky['alpha'][:4] == b'RIFF'
Z = np.load(pack.geo.D+'/cloud/clouds.npz'); T = Z['tile']; u8 = lambda a: (np.clip(a, 0, 1)*255+.5).astype('u1'); C = u8(Z['cover'])
pack.write(out+'/weather.bin', {'evening.clouds': {'w': 1024, 'h': 1024, 'col': pack.webp(u8(T[..., :3]), q), 'alpha': pack.webp(np.repeat(u8(T[..., 3:]), 3, -1), qa), 'nrm': None}, 'evening.cover': {'w': C.shape[1], 'h': C.shape[0], 'col': pack.webp(np.repeat(C[..., None], 3, -1), qc), 'alpha': None, 'nrm': None}, 'evening.sky': sky}, {})
c = np.load(pack.geo.D+'/cloud/cells.npy'); N = 136; b = np.zeros(N*N, 'u1'); b[c[:, 1].astype(int)*N+c[:, 0]] = 1; pack.write(out+'/clouds.bin', {}, {'evening.cells': np.packbits(b, bitorder='little')}, {'evening.cells': {'n': N, 'step': 4800}})
