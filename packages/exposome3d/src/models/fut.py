"""This story's data/<name>.bin, written and read by the shared sculpting kit's film() and film_read() (tools/forms/kit.py: what a mesh may carry stands there).

  from fut import write, load
  write('table', meshes={'cup': mesh or [finest, .. coarsest]}, arrays={'pos': np.int16 array}, images={'cloth': 'file.webp'}, meta={...})
"""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import film, film_read, cache_order as order, SOFTBOX as KEY

DATA = os.environ.get('EXPO_DATA') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data')

def write(name, meshes=None, arrays=None, images=None, meta=None, quiet=False): film(os.path.join(DATA, name + '.bin'), meshes, arrays, images, meta, quiet, order)   # (order: a script may set another, table_pack.py)
def load(name): return film_read(os.path.join(DATA, name + '.bin'))
