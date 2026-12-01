"""«Живые пиксели» (2026-12-01, the owner: «живой пиксельный… анимка» — the language of a reference app, our own art):
our blue 3D icons (public/icons3d) brought down to a 16 px grid with a small palette, then 8 frames each — a hop with a
squash and a single light pixel crossing the icon. Output: public/pixel/<name>.png, a strip of 8 frames 16×18
(displayed ×2 with image-rendering: pixelated). Run: python3 scripts/pixel/nav_sprites.py"""
from PIL import Image
import os
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'public')
G, H, N = 16, 18, 8
NAMES = ['cases', 'dice', 'upgrade', 'bonus', 'more', 'profile', 'quests', 'chest', 'gift'] 

def pix(name):
    im = Image.open(os.path.join(ROOT, 'icons3d', name + '.webp')).convert('RGBA')
    bb = im.getbbox(); im = im.crop(bb)
    w, h = im.size; s = G / max(w, h)
    im = im.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    a = im.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    rgb = im.convert('RGB').quantize(colors=10, method=Image.MEDIANCUT).convert('RGB')
    out = Image.new('RGBA', im.size); out.paste(rgb, (0, 0)); out.putalpha(a)
    # a 1-px dark outline: the pixel-art edge
    o = Image.new('RGBA', (out.width + 2, out.height + 2))
    dark = Image.new('RGBA', out.size, (12, 22, 44, 255)); m = out.getchannel('A')
    for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)): o.paste(dark, (dx, dy), m)
    o.alpha_composite(out, (1, 1))
    o.thumbnail((G, G), Image.NEAREST)
    return o

HOP = [0, 0, 1, 2, 1, 0, 0, 0]
SQ = [0, 1, 0, 0, 0, 1, 0, 0]   # 1 = one row shorter (squash on take-off and landing)
for n in NAMES:
    if not os.path.exists(os.path.join(ROOT, 'icons3d', n + '.webp')): continue
    base = pix(n); strip = Image.new('RGBA', (G * N, H))
    for f in range(N):
        fr = base
        if SQ[f]: fr = base.resize((base.width, base.height - 1), Image.NEAREST)
        x = f * G + (G - fr.width) // 2; y = H - fr.height - HOP[f]
        strip.alpha_composite(fr, (x, y))
        # a light pixel crossing the icon diagonally on frames 3..6
        k = f - 3
        if 0 <= k < 4:
            px, py = f * G + 3 + k * 3, H - fr.height - HOP[f] + 2 + k * 2
            for dx, dy in ((0, 0), (1, 0), (0, 1)):
                X, Y = px + dx, py + dy
                if 0 <= Y < H and strip.getpixel((X, Y))[3] > 0: strip.putpixel((X, Y), (255, 255, 255, 255))
    strip.save(os.path.join(ROOT, 'pixel', n + '.png'), optimize=True)
print('ok')
