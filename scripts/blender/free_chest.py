"""The free case chest for the bot's «Бесплатный кейс готов» photo: a voxel treasure chest of planks, iron and
gold, lid open, coins inside. Matte daylight look, no neon. The photo itself is laid out by scripts/gen_promo.mjs.

    blender -b --factory-startup --python scripts/blender/free_chest.py -- public/promo/free-chest.webp [--quick]
"""
import math
import os
import random
import sys

import bpy
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
POSITIONAL = [a for a in ARGS if not a.startswith('--')]
OUT = os.path.abspath(POSITIONAL[0] if POSITIONAL else 'public/promo/free-chest.webp')
QUICK = '--quick' in ARGS
SIZE = 360 if QUICK else 1000
SAMPLES = 24 if QUICK else 160
random.seed(7)


def lin(c):
    """sRGB 0–255 → linear 0–1."""
    def ch(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (ch(c[0]), ch(c[1]), ch(c[2]), 1.0)


# name: (sRGB colour, emission strength, shade jitter, roughness, metallic)
PALETTE = {
    'wood': ((150, 92, 52), 0, 0.10, 0.8, 0),
    'wood2': ((122, 72, 40), 0, 0.10, 0.8, 0),
    'gap': ((62, 36, 22), 0, 0.06, 0.9, 0),
    'inner': ((84, 50, 30), 0, 0.08, 0.9, 0),
    'iron': ((70, 72, 82), 0, 0.06, 0.45, 0.8),
    'rivet': ((150, 152, 162), 0, 0.04, 0.35, 0.9),
    'gold': ((236, 178, 64), 0, 0.06, 0.3, 1.0),
    'gold2': ((204, 140, 40), 0, 0.06, 0.32, 1.0),
    'coin': ((250, 200, 82), 0.15, 0.10, 0.28, 1.0),
    'coin2': ((222, 162, 52), 0.1, 0.10, 0.3, 1.0),
    'ruby': ((214, 44, 58), 0.2, 0.05, 0.15, 0),
    'sapphire': ((52, 110, 232), 0.2, 0.05, 0.15, 0),
    'keyhole': ((22, 16, 14), 0, 0.0, 0.9, 0),
}

W, D, H = 34, 22, 16  # base: x width, y depth, z height
grids = {'base': {}, 'lid': {}}


def put(g, x, y, z, key):
    grids[g][(x, y, z)] = key


def plank(z):
    return 'gap' if z % 5 == 4 else ('wood' if (z // 5) % 2 == 0 else 'wood2')


# ---------- Base ----------
for x in range(W):
    for y in range(D):
        for z in range(H):
            wall = x < 2 or x >= W - 2 or y < 2 or y >= D - 2 or z < 2
            if not wall:
                continue
            key = plank(z)
            # Iron bands round the box and an iron rim on top.
            if x in (5, 6, 7, W - 8, W - 7, W - 6) or z >= H - 2:
                key = 'iron'
            if key == 'iron' and z in (3, 8, 12) and (x in (6, W - 7) or z >= H - 2) and (y < 1 or y >= D - 1 or x < 1 or x >= W - 1):
                key = 'rivet'
            # Gold corner caps.
            cx = x < 3 or x >= W - 3
            cy = y < 3 or y >= D - 3
            cz = z < 3 or z >= H - 3
            if (cx and cy and cz) or (cx and cy and z in (0, H - 1)):
                key = 'gold'
            put('base', x, y, z, key)

# Lock plate on the front (y = 0 face, one voxel proud).
for x in range(W // 2 - 3, W // 2 + 3):
    for z in range(7, 14):
        key = 'gold' if x in (W // 2 - 3, W // 2 + 2) or z in (7, 13) else 'gold2'
        if x in (W // 2 - 1, W // 2) and z in (9, 10, 11):
            key = 'keyhole'
        put('base', x, -1, z, key)

# Treasure inside: a mound of coins with a couple of gems.
for x in range(2, W - 2):
    for y in range(2, D - 2):
        dx = (x - W / 2) / (W / 2 - 2)
        dy = (y - D / 2) / (D / 2 - 2)
        top = int(H - 1 + 3.2 * (1 - min(1, dx * dx * 0.8 + dy * dy * 0.9)) + random.random() * 1.2)
        for z in range(2, top):
            put('base', x, y, z, 'coin' if random.random() < 0.6 else 'coin2')
for gx, gy, key in ((11, 8, 'ruby'), (22, 12, 'sapphire'), (17, 6, 'ruby')):
    for x in range(gx, gx + 2):
        for y in range(gy, gy + 2):
            zt = max(z for (a, b, z) in grids['base'] if a == x and b == y)
            put('base', x, y, zt + 1, key)

# ---------- Lid (built closed, relative to the hinge at the back top edge; rotated open below) ----------
HINGE = Vector((0, D, H))
LID_H = 9
for x in range(W):
    for y in range(D):
        # An arched top: lower towards the front and the back.
        t = (y + 0.5) / D
        top = int(4 + (LID_H - 4) * math.sin(math.pi * t) + 0.5)
        for z in range(top):
            shell = x < 2 or x >= W - 2 or y < 2 or y >= D - 2 or z >= top - 2 or z == 0
            if not shell:
                continue
            edge = x < 2 or x >= W - 2 or y < 2 or y >= D - 2
            key = 'wood' if (y // 4) % 2 == 0 else 'wood2'
            if z == 0 and not edge:
                key = 'inner'
            elif x in (5, 6, 7, W - 8, W - 7, W - 6) or (z < 2 and edge):
                key = 'iron'
            if (x < 3 or x >= W - 3) and (y < 3 or y >= D - 3):
                key = 'gold'
            if y < 2 and W // 2 - 2 <= x < W // 2 + 2 and z < 4:
                key = 'gold'  # the latch
            put('lid', x, y - D, z, key)

FACES = [
    ((1, 0, 0), [(1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)]),
    ((-1, 0, 0), [(0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)]),
    ((0, 1, 0), [(0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0)]),
    ((0, -1, 0), [(0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)]),
    ((0, 0, 1), [(0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)]),
    ((0, 0, -1), [(0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)]),
]
SHADES = 3


def make_material(name, key, shade):
    rgb, strength, jitter, rough, metal = PALETTE[key]
    f = 1 + jitter * (shade - 1)
    col = lin([min(255, v * f) for v in rgb])
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = col
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if strength:
        bsdf.inputs['Emission Color'].default_value = col
        bsdf.inputs['Emission Strength'].default_value = strength
    return m


def build(name):
    cells = grids[name]
    mats = [(k, s) for k in PALETTE for s in range(SHADES)]
    index = {ks: i for i, ks in enumerate(mats)}
    verts, faces, mat_ids, vmap = [], [], [], {}

    def v(p):
        if p not in vmap:
            vmap[p] = len(verts)
            verts.append(p)
        return vmap[p]

    for (x, y, z), key in cells.items():
        shade = random.randrange(SHADES)
        for (dx, dy, dz), quad in FACES:
            if (x + dx, y + dy, z + dz) in cells:
                continue
            faces.append([v((x + a, y + b, z + c)) for a, b, c in quad])
            mat_ids.append(index[(key, shade)])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    for k, s in mats:
        mesh.materials.append(make_material(f'{name}.{k}.{s}', k, s))
    for poly, mid in zip(mesh.polygons, mat_ids):
        poly.material_index = mid
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
base = build('base')
lid = build('lid')
lid.location = HINGE
lid.rotation_euler = (math.radians(-112), 0, 0)

# A floor that only catches the shadow.
bpy.ops.mesh.primitive_plane_add(size=400, location=(W / 2, D / 2, 0))
floor = bpy.context.active_object
floor.is_shadow_catcher = True

# ---------- Camera, lights, render ----------
scene = bpy.context.scene
target = Vector((W / 2, D / 2 + 2, 15))
cam_data = bpy.data.cameras.new('cam')
cam_data.lens = 85
cam = bpy.data.objects.new('cam', cam_data)
scene.collection.objects.link(cam)
yaw, pitch = math.radians(-28), math.radians(24)
direction = Vector((math.sin(yaw) * math.cos(pitch), -math.cos(yaw) * math.cos(pitch), math.sin(pitch)))
cam.location = target + direction * 175
cam.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler()
scene.camera = cam

key_light = bpy.data.objects.new('key', bpy.data.lights.new('key', 'AREA'))
key_light.data.energy = 90000
key_light.data.size = 60
key_light.data.color = (1.0, 0.94, 0.86)
key_light.location = (-50, -70, 90)
key_light.rotation_euler = (target - key_light.location).to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(key_light)
fill = bpy.data.objects.new('fill', bpy.data.lights.new('fill', 'AREA'))
fill.data.energy = 30000
fill.data.size = 80
fill.data.color = (0.82, 0.88, 1.0)
fill.location = (90, -40, 40)
fill.rotation_euler = (target - fill.location).to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(fill)
glow = bpy.data.objects.new('treasure', bpy.data.lights.new('treasure', 'POINT'))
glow.data.energy = 4000
glow.data.color = (1.0, 0.78, 0.4)
glow.data.shadow_soft_size = 6
glow.location = (W / 2, D / 2, H + 6)
scene.collection.objects.link(glow)
world = bpy.data.worlds.new('studio')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.32, 0.3, 0.3, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
scene.world = world

scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = SIZE
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 90
try:
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Base Contrast'
except TypeError:
    pass
os.makedirs(os.path.dirname(OUT), exist_ok=True)
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('wrote', OUT)
