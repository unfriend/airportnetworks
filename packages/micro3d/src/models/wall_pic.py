"""A picture of one number a pixel, as WebP bytes (LK.pics reads it; sets/look.js)."""
import io
import numpy as np
from PIL import Image
def webp(a, q): b = io.BytesIO(); Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8)).convert('RGB').save(b, 'WEBP', quality=min(q, 100), method=5, lossless=q > 100); return np.frombuffer(b.getvalue(), np.uint8)
