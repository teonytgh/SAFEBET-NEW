"""PNG renders of rocket_shell.py → public/rocket/*.webp (python3 scripts/blender/rocket_post.py <render dir>)."""
import json, os, shutil, sys
from PIL import Image

SRC = sys.argv[1]
DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'rocket')
os.makedirs(DST, exist_ok=True)
for name, width in (('capsule-pad', 240), ('capsule-fly', 240), ('nose', 960), ('tail', 960)):
    im = Image.open(os.path.join(SRC, name + '.png')).convert('RGBA')
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(os.path.join(DST, name + '.webp'), quality=86, method=6)
    print(name, im.size)
print(json.load(open(os.path.join(SRC, 'capsule.json'))))
