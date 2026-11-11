"""«Брейнрот-Сити» (2026-11-11): voxel dioramas, one per game — the places of BrainrotCrash's world.

    blender -b --factory-startup --python scripts/blender/city.py -- <out dir (PNG)> [only,names]
    python3 scripts/blender/city_post.py <out dir>      → public/city/*.webp

lab (upgrader), port (crash), mine (mines), casino (dice), arena (battles), shop (cases), pier (fishing, later).
Isometric, transparent film, a dark tile with a neon edge under each.
"""
import math, os, random, sys
import bpy

A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(A[0] if A else '/tmp/city')
ONLY = A[1].split(',') if len(A) > 1 else None
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 72
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = 600
    sc.view_settings.view_transform = 'AgX'
    looks = [i.identifier for i in bpy.types.ColorManagedViewSettings.bl_rna.properties['look'].enum_items]
    for lk in ('AgX - Punchy', 'Punchy'):
        if lk in looks:
            sc.view_settings.look = lk
            break
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.03, 0.03, 0.06, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
    return sc


MATS = {}
def mat(col, rough=0.6, metal=0.0, emit=0.0, alpha=1.0):
    key = (col, rough, metal, emit, alpha)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('m'); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*col, 1)
        b.inputs['Emission Strength'].default_value = emit
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        b.inputs['Transmission Weight'].default_value = 0.6
    MATS[key] = m
    return m


def box(x, y, z, sx, sy, sz, m, rz=0.0, rx=0.0, ry=0.0, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + sz / 2), rotation=(rx, ry, rz))
    o = bpy.context.object; o.scale = (sx, sy, sz); o.data.materials.append(m)
    if bevel:
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = bevel; bv.segments = 1
    return o


def cyl(x, y, z, r, h, m, verts=8, r2=None, rz=0.0):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=(x, y, z + h / 2), rotation=(0, 0, rz))
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=(x, y, z + h / 2), rotation=(0, 0, rz))
    o = bpy.context.object; o.data.materials.append(m); return o


def ball(x, y, z, r, m):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=(x, y, z))
    o = bpy.context.object; o.data.materials.append(m); return o


RED = (0.75, 0.05, 0.05); EMBER = (1.0, 0.35, 0.05); GOLD = (1.0, 0.65, 0.12); BLUE = (0.1, 0.35, 1.0)
CYAN = (0.1, 0.85, 1.0); GREEN = (0.15, 0.9, 0.35); PINK = (1.0, 0.15, 0.6); VIOLET = (0.5, 0.2, 1.0)
STEEL = (0.16, 0.17, 0.2); DARK = (0.05, 0.05, 0.07); STONE = (0.25, 0.25, 0.28); WOOD = (0.33, 0.18, 0.08)
SAND = (0.75, 0.6, 0.38); WHITE = (0.92, 0.92, 0.92)


def tile(neon):
    box(0, 0, -0.5, 6.6, 6.6, 0.5, mat((0.07, 0.07, 0.1), 0.5, 0.3), bevel=0.08)
    for s in (-1, 1):
        box(0, s * 3.32, -0.3, 6.6, 0.06, 0.08, mat(neon, emit=7), bevel=0)
        box(s * 3.32, 0, -0.3, 0.06, 6.6, 0.08, mat(neon, emit=7), bevel=0)


def lights(key=(1, 0.9, 0.8), rim=(0.4, 0.55, 1.0)):
    def L(loc, e, col, size):
        d = bpy.data.lights.new('L', 'AREA'); d.energy = e; d.color = col; d.size = size
        o = bpy.data.objects.new('L', d); o.location = loc; bpy.context.collection.objects.link(o)
        from mathutils import Vector
        o.rotation_euler = (Vector((0, 0, 1)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    L((-6, -7, 9), 2600, key, 6); L((7, 3, 6), 1300, rim, 5); L((0, 6, 3), 500, (1, 0.3, 0.2), 4)


def shoot(sc, name, scale=9.0, cz=1.25):
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = scale
    o = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(o)
    rx, rz = math.radians(58), math.radians(45)
    d = 30
    o.location = (d * math.sin(rx) * math.sin(rz), -d * math.sin(rx) * math.cos(rz), cz + d * math.cos(rx))
    o.rotation_euler = (rx, 0, rz)
    sc.camera = o
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)


def lab():
    tile(EMBER)
    cyl(0, 0, 0, 1.9, 0.35, mat(STEEL, 0.35, 0.9))
    cyl(0, 0, 0.35, 1.55, 0.1, mat(EMBER, emit=9))
    cyl(0, 0, 0.45, 1.2, 0.3, mat(DARK, 0.3, 0.9))
    cyl(0, 0, 0.75, 0.95, 2.3, mat((0.5, 0.8, 1.0), 0.05, 0, 0, 0.25), verts=16)
    ball(0, 0, 1.75, 0.5, mat(EMBER, emit=14)); ball(0, 0, 1.75, 0.72, mat(GOLD, 0.2, 0, 1.5, 0.3))
    cyl(0, 0, 3.05, 1.1, 0.3, mat(STEEL, 0.3, 0.9)); cyl(0, 0, 3.35, 0.5, 0.35, mat(RED, 0.3, 0.4)); ball(0, 0, 3.85, 0.16, mat(RED, emit=10))
    for sx, col in ((-2.3, GREEN), (2.3, CYAN)):
        box(sx, 1.6, 0, 1.0, 1.0, 2.0, mat(STEEL, 0.4, 0.8)); box(sx, 1.08, 0.5, 0.6, 0.05, 1.1, mat(col, emit=8), bevel=0)
        box(sx * 0.62, 1.6, 0.25, abs(sx) * 0.7, 0.22, 0.22, mat((0.5, 0.5, 0.55), 0.3, 1))
    box(-2.2, -2.0, 0, 1.3, 0.8, 0.9, mat(STEEL, 0.4, 0.7)); box(-2.2, -2.2, 0.9, 1.1, 0.1, 0.7, mat(CYAN, emit=5), rx=math.radians(-25), bevel=0)
    for i in range(3): box(-2.6 + i * 0.4, -2.35, 0.75, 0.18, 0.1, 0.12, mat((RED, GREEN, GOLD)[i], emit=8), bevel=0)
    box(2.2, -2.1, 0, 0.7, 0.7, 0.7, mat((0.8, 0.7, 0.1), 0.5)); box(2.2, -2.1, 0.7, 0.5, 0.5, 0.5, mat((0.8, 0.7, 0.1), 0.5))


def port():
    tile(RED)
    cyl(0.3, 0, 0, 2.3, 0.3, mat(STEEL, 0.5, 0.6)); cyl(0.3, 0, 0.3, 1.9, 0.06, mat(GOLD, emit=5))
    cyl(0.3, 0, 0.5, 0.75, 2.4, mat(RED, 0.3, 0.2, 0), verts=12); cyl(0.3, 0, 2.9, 0.75, 1.1, mat(WHITE, 0.3), verts=12, r2=0.12)
    cyl(0.3, 0, 1.7, 0.77, 0.25, mat(WHITE, 0.3), verts=12); ball(0.3 - 0.55, -0.55, 2.25, 0.3, mat(CYAN, emit=6))
    for a in (0, 120, 240):
        r = math.radians(a + 30); box(0.3 + 0.95 * math.cos(r), 0.95 * math.sin(r), 0.36, 0.7, 0.14, 1.0, mat(STEEL, 0.4, 0.8), rz=r)
    cyl(0.3, 0, 0.3, 0.5, 0.25, mat(DARK, 0.4, 0.9), verts=12, r2=0.35); ball(0.3, 0, 0.3, 0.3, mat(EMBER, emit=20))
    for z in range(8):
        for sx, sy in ((-0.3, -0.3), (0.3, -0.3), (-0.3, 0.3), (0.3, 0.3)):
            box(-2.2 + sx, 1.7 + sy, z * 0.5, 0.1, 0.1, 0.5, mat((0.6, 0.15, 0.1), 0.5, 0.6), bevel=0)
        box(-2.2, 1.7, z * 0.5 + 0.45, 0.7, 0.7, 0.06, mat((0.6, 0.15, 0.1), 0.5, 0.6), bevel=0)
    box(-1.3, 1.1, 2.6, 1.7, 0.16, 0.16, mat(STEEL, 0.4, 0.8), rz=math.radians(-35)); ball(-2.2, 1.7, 4.15, 0.15, mat(RED, emit=14))
    box(2.3, -2.2, 0, 1.2, 1.0, 0.9, mat(STEEL, 0.5, 0.5)); box(2.3, -2.72, 0.35, 0.8, 0.04, 0.35, mat(CYAN, emit=5), bevel=0)
    cyl(2.3, -2.2, 0.9, 0.08, 0.9, mat(STEEL, 0.3, 1)); cyl(2.3, -2.2, 1.8, 0.45, 0.12, mat(WHITE, 0.4), verts=12, r2=0.2)
    for i in range(6):
        a = i * math.pi / 3; ball(0.3 + 2.1 * math.cos(a), 2.1 * math.sin(a), 0.36, 0.09, mat(GOLD, emit=12))


def mine():
    tile(CYAN)
    random.seed(7)
    for i in range(46):
        a = random.uniform(0.2, math.pi * 1.25); r = random.uniform(0, 2.2); s = random.uniform(0.7, 1.3)
        x, y = 0.6 + r * math.cos(a) * 0.9, 0.9 + r * math.sin(a) * 0.75
        h = max(0.4, 3.0 - r * 1.1 + random.uniform(-0.3, 0.3))
        g = random.uniform(0.2, 0.3); box(x, y, 0, s, s, h, mat((g, g, g + 0.03), 0.9), rz=random.uniform(0, 0.5), bevel=0.05)
    box(0, -0.75, 0, 1.3, 0.5, 1.5, mat((0.01, 0.01, 0.015), 1), bevel=0)
    for sx in (-0.75, 0.75): box(sx, -1.0, 0, 0.22, 0.22, 1.7, mat(WOOD, 0.8))
    box(0, -1.0, 1.6, 1.9, 0.26, 0.24, mat(WOOD, 0.8)); ball(0, -1.15, 1.45, 0.13, mat(GOLD, emit=14))
    for sx in (-0.3, 0.3): box(sx, -2.1, 0, 0.08, 2.4, 0.07, mat((0.5, 0.5, 0.55), 0.3, 1), bevel=0)
    for i in range(5): box(0, -1.1 - i * 0.5, 0, 0.9, 0.14, 0.04, mat(WOOD, 0.8), bevel=0)
    box(0, -2.3, 0.12, 0.85, 1.0, 0.5, mat((0.3, 0.18, 0.1), 0.6, 0.3))
    for i in range(7): box(random.uniform(-0.25, 0.25), -2.3 + random.uniform(-0.3, 0.3), 0.55 + random.uniform(0, 0.15), 0.25, 0.25, 0.25, mat(GOLD, 0.2, 1, 1.5), rz=random.uniform(0, 1))
    for x, y, c, h in ((-2.3, -0.4, CYAN, 1.3), (-1.9, 0.3, VIOLET, 0.9), (2.4, -1.3, CYAN, 1.0), (2.0, -0.6, PINK, 0.7), (-2.5, -1.3, VIOLET, 0.6)):
        box(x, y, 0, 0.32, 0.32, h, mat(c, 0.1, 0, 5), rz=0.6, rx=random.uniform(-0.25, 0.25), ry=random.uniform(-0.25, 0.25), bevel=0.06)
    for i in range(3): cyl(2.3 + i * 0.22, -2.5, 0, 0.09, 0.55, mat(RED, 0.5))
    ball(2.5, -2.5, 0.7, 0.07, mat(GOLD, emit=18))


def casino():
    tile(PINK)
    box(0, 0.5, 0, 4.2, 3.4, 2.4, mat((0.16, 0.06, 0.22), 0.5)); box(0, 0.5, 2.4, 4.5, 3.7, 0.25, mat((0.1, 0.04, 0.14), 0.4))
    box(0, -1.25, 0, 1.0, 0.1, 1.6, mat(GOLD, emit=5), bevel=0)
    for i in range(7): box(-1.8 + i * 0.6, -1.55, 1.75, 0.6, 0.8, 0.12, mat(RED if i % 2 else WHITE, 0.5), rx=math.radians(18), bevel=0)
    box(0, -1.28, 2.75, 3.2, 0.12, 0.8, mat((0.05, 0.02, 0.08), 0.4)); box(0, -1.36, 2.95, 2.8, 0.05, 0.12, mat(PINK, emit=12), bevel=0); box(0, -1.36, 3.25, 2.2, 0.05, 0.1, mat(CYAN, emit=12), bevel=0)
    for i in range(9): ball(-1.6 + i * 0.4, -1.4, 3.6, 0.08, mat(GOLD, emit=16))
    for sx in (-1.5, 1.5): box(sx, -1.22, 0.8, 0.7, 0.06, 0.9, mat(CYAN, emit=3), bevel=0)
    def die(x, y, z, s, rz, rx):
        box(x, y, z, s, s, s, mat(WHITE, 0.25), rz=rz, rx=rx, bevel=0.1)
    die(-1.0, 0.6, 2.75, 1.25, 0.5, 0.0); die(0.9, 0.2, 2.75, 1.0, -0.3, 0.0); die(0.2, 0.9, 3.9, 0.8, 0.9, 0.3)
    for x, y, z in ((-1.25, 0.02, 3.4), (-0.85, 0.1, 3.4), (-1.05, 0.05, 3.1), (0.7, -0.33, 3.3), (1.05, -0.3, 3.2)):
        ball(x, y, z, 0.1, mat(DARK, 0.3))
    for sx in (-2.7, 2.7):
        cyl(sx, -2.3, 0, 0.1, 2.0, mat(STEEL, 0.3, 1)); ball(sx, -2.3, 2.15, 0.22, mat(GOLD, emit=16))
    box(0, -2.3, 0, 1.6, 1.4, 0.05, mat(RED, 0.7), bevel=0)


def arena():
    tile(GOLD)
    cyl(0, 0, 0, 2.0, 0.12, mat(SAND, 0.9), verts=24)
    n = 20
    for i in range(n):
        a = 2 * math.pi * i / n
        if abs(a - math.radians(250)) < 0.33: continue
        for t, (r, h) in enumerate(((2.35, 0.9), (2.85, 1.6))):
            g = 0.3 + 0.04 * (i % 2)
            box(r * math.cos(a), r * math.sin(a), 0, 0.62, 0.9, h, mat((g, g * 0.95, g * 0.9), 0.8), rz=a + math.pi / 2)
        if i % 2 == 0: ball(2.85 * math.cos(a), 2.85 * math.sin(a), 1.85, 0.13, mat(EMBER, emit=18))
    for sx, c in ((-0.9, RED), (0.9, BLUE)):
        cyl(sx, 0.2, 0.12, 0.05, 1.7, mat(STEEL, 0.3, 1)); box(sx + 0.3, 0.2, 1.35, 0.6, 0.04, 0.4, mat(c, 0.5, 0, 2), bevel=0)
        box(sx, -0.6, 0.12, 0.5, 0.5, 0.5, mat(c, 0.3, 0.2, 0.6))
    for s in (-1, 1):
        box(0, -0.2, 0.9, 0.1, 0.03, 1.5, mat((0.8, 0.8, 0.85), 0.2, 1), ry=s * 0.6, bevel=0)
    box(0, -0.2, 0.5, 0.5, 0.06, 0.08, mat(GOLD, 0.2, 1, 1), bevel=0)


def shop():
    tile(GREEN)
    box(0, 0.6, 0, 4.4, 3.2, 2.6, mat((0.1, 0.13, 0.2), 0.5)); box(0, 0.6, 2.6, 4.7, 3.5, 0.22, mat((0.06, 0.08, 0.13), 0.4))
    box(-0.7, -1.02, 0.5, 2.3, 0.06, 1.5, mat((1.0, 0.75, 0.4), emit=3.5), bevel=0)
    box(-0.7, -1.3, 0.5, 1.0, 0.6, 0.55, mat(WOOD, 0.6)); box(-0.7, -1.3, 1.05, 1.04, 0.64, 0.25, mat((0.45, 0.25, 0.1), 0.6), rx=math.radians(-18))
    for sx in (-1.05, -0.35): box(sx, -1.3, 0.5, 0.12, 0.66, 0.6, mat(GOLD, 0.2, 1, 0.8))
    ball(-0.7, -1.3, 1.05, 0.2, mat(GOLD, emit=18))
    box(1.5, -1.02, 0, 0.9, 0.06, 1.8, mat((0.2, 0.9, 0.5), emit=2.5), bevel=0)
    for i in range(8): box(-1.95 + i * 0.56, -1.45, 2.05, 0.56, 0.9, 0.1, mat(GREEN if i % 2 else WHITE, 0.5, 0, 0.3 if i % 2 else 0), rx=math.radians(20), bevel=0)
    box(0, -1.1, 3.0, 2.6, 0.14, 0.7, mat((0.04, 0.05, 0.08), 0.4)); box(0, -1.2, 3.2, 2.2, 0.05, 0.12, mat(GOLD, emit=12), bevel=0); box(0, -1.2, 2.95, 1.5, 0.05, 0.08, mat(GREEN, emit=12), bevel=0)
    for x, y, c in ((2.4, -2.3, RED), (-2.5, -2.4, VIOLET), (1.6, -2.6, GOLD)):
        box(x, y, 0, 0.7, 0.6, 0.45, mat(c, 0.4, 0.2, 0.3)); box(x, y, 0.45, 0.72, 0.62, 0.16, mat(c, 0.4, 0.2, 0.6))
    cyl(-2.7, -1.6, 0, 0.09, 2.2, mat(STEEL, 0.3, 1)); ball(-2.7, -1.6, 2.35, 0.22, mat(GOLD, emit=16))


def pier():
    tile(BLUE)
    box(0, 0, -0.02, 6.4, 6.4, 0.1, mat((0.03, 0.2, 0.45), 0.08, 0.2, 0.4), bevel=0)
    for i in range(9): box(-0.2, 2.8 - i * 0.6, 0.45, 1.5, 0.52, 0.1, mat(WOOD, 0.8))
    for i in range(5):
        for sx in (-0.85, 0.45): cyl(sx, 2.8 - i * 1.2, 0, 0.11, 0.55, mat((0.25, 0.14, 0.07), 0.8))
    box(1.5, 2.3, 0, 1.7, 1.5, 1.5, mat((0.5, 0.2, 0.1), 0.7)); box(1.5, 2.3, 1.5, 2.0, 1.8, 0.2, mat((0.2, 0.08, 0.06), 0.6)); box(1.5, 1.53, 0.5, 0.6, 0.05, 0.6, mat(GOLD, emit=5), bevel=0)
    cyl(-0.8, -1.9, 0.55, 0.06, 1.9, mat(STEEL, 0.3, 1)); ball(-0.8, -1.9, 2.6, 0.24, mat(GOLD, emit=18))
    box(0.2, -1.9, 0.55, 0.05, 0.05, 1.8, mat(WOOD, 0.6), rx=math.radians(-40), bevel=0); ball(0.2, -3.0, 0.12, 0.13, mat(RED, emit=6))
    for x, y, c in ((2.0, -1.5, EMBER), (-2.3, -0.5, PINK), (2.4, 0.3, GREEN)):
        box(x, y, 0.05, 0.7, 0.3, 0.3, mat(c, 0.3, 0, 2.5), rz=random.uniform(0, 3)); box(x - 0.4, y, 0.1, 0.25, 0.08, 0.3, mat(c, 0.3, 0, 2.5))
    for x, y in ((-2.2, 2.0), (2.3, -2.6)): cyl(x, y, 0.04, 0.45, 0.03, mat((0.1, 0.5, 0.2), 0.6), verts=10)


SCENES = {'lab': lab, 'port': port, 'mine': mine, 'casino': casino, 'arena': arena, 'shop': shop, 'pier': pier}
for name, fn in SCENES.items():
    if ONLY and name not in ONLY: continue
    MATS.clear(); sc = reset(); fn(); lights(); shoot(sc, name)
