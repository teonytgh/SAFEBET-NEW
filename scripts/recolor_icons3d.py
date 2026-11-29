"""
Recolours Microsoft Fluent Emoji 3D pictures (MIT) into our blue 3D icon pack (public/icons3d): the colour ramp is
learned from the pack itself (mean colour per luminance step over every opaque pixel), then each picture's luminance
is mapped through it. Usage: python3 scripts/recolor_icons3d.py <in.png> <out.webp> [size] [dark]
"""
import glob, sys
import numpy as np
from PIL import Image

def ramp():
    acc = np.zeros((256, 3)); cnt = np.zeros(256)
    for p in glob.glob('public/icons3d/*.webp'):
        a = np.asarray(Image.open(p).convert('RGBA')).reshape(-1, 4).astype(float)
        a = a[a[:, 3] > 200]
        lum = (0.299 * a[:, 0] + 0.587 * a[:, 1] + 0.114 * a[:, 2]).astype(int)
        np.add.at(acc, lum, a[:, :3]); np.add.at(cnt, lum, 1)
    ok = cnt > 20
    xs = np.arange(256)
    return np.stack([np.interp(xs, xs[ok], acc[ok, c] / cnt[ok]) for c in range(3)], 1)

def recolor(src, dst, size=192, dark=False):
    lut = ramp()
    im = Image.open(src).convert('RGBA')
    a = np.asarray(im).astype(float)
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    # Stretch the picture's own light range over the ramp, so every emoji spans dark navy → white highlights.
    m = a[..., 3] > 30
    lo, hi = np.percentile(lum[m], 2), np.percentile(lum[m], 99.5)
    t = np.clip((lum - lo) / max(1, hi - lo), 0, 1) * 255
    if dark:
        t = t * 0.42
    rgb = lut[t.astype(int)]
    out = np.dstack([rgb, a[..., 3]]).astype(np.uint8)
    img = Image.fromarray(out, 'RGBA')
    img = img.crop(img.getbbox())
    w, h = img.size; s = max(w, h); pad = int(s * 0.04)
    c = Image.new('RGBA', (s + 2 * pad, s + 2 * pad), (0, 0, 0, 0)); c.paste(img, ((s + 2 * pad - w) // 2, (s + 2 * pad - h) // 2), img)
    c.resize((size, size), Image.LANCZOS).save(dst, 'WEBP', quality=88, method=6)

if __name__ == '__main__':
    recolor(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 192, len(sys.argv) > 4 and sys.argv[4] == 'dark')
