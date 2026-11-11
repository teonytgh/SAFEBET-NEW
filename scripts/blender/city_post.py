"""PNG renders of city.py → public/city/*.webp (python3 scripts/blender/city_post.py <render dir>)."""
import os, sys
from PIL import Image

SRC = sys.argv[1]
DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'city')
os.makedirs(DST, exist_ok=True)
for name in ('lab', 'port', 'mine', 'casino', 'arena', 'shop', 'pier'):
    im = Image.open(os.path.join(SRC, name + '.png')).convert('RGBA')
    box = im.getbbox()
    im = im.crop(box)
    side = max(im.size)
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    sq.paste(im, ((side - im.width) // 2, side - im.height))
    sq.resize((440, 440), Image.LANCZOS).save(os.path.join(DST, name + '.webp'), quality=88, method=6)
