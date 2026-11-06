"""3D menu icons (2026-11-06, the owner: «сделай меню красивое через блендер»): one chunky, bevelled, glossy object per
menu item in the «Сталь» palette (gunmetal, ember orange, green), lit from the top left, rendered on transparency.
Run: blender -b -P scripts/blender/menu_icons.py -- <out dir>   → <out>/<route>.png (512²)."""
import bpy, math, sys, os
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/menu'
os.makedirs(OUT, exist_ok=True)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    try:
        s.render.engine = 'BLENDER_EEVEE_NEXT'
    except TypeError:
        s.render.engine = 'BLENDER_EEVEE'
    s.render.resolution_x = s.render.resolution_y = 512
    s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.6
    s.collection.objects.link(cam); s.camera = cam
    cam.location = (2.6, -3.2, 2.4)
    direction = Vector((0, 0, 0.05)) - cam.location
    cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    for name, loc, energy, size in [('key', (-3, -3, 5), 420, 3), ('fill', (4, -1, 2), 140, 4), ('rim', (0, 4, 3), 320, 2)]:
        l = bpy.data.objects.new(name, bpy.data.lights.new(name, 'AREA'))
        l.data.energy = energy; l.data.size = size
        l.location = loc
        l.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        s.collection.objects.link(l)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.35

MATS = {}
def mat(name, color, metal=0.2, rough=0.35, emit=0.0):
    key = (name, color, metal, rough, emit)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*color, 1)
        b.inputs['Emission Strength'].default_value = emit
    MATS[key] = m
    return m

STEEL = (0.18, 0.2, 0.23); STEEL2 = (0.32, 0.35, 0.4); EMBER = (1.0, 0.36, 0.06); GREEN = (0.15, 0.8, 0.3)
GOLD = (1.0, 0.68, 0.12); RED = (0.85, 0.08, 0.08); WHITE = (0.92, 0.93, 0.95); BLUE = (0.15, 0.45, 1.0)

def bevel(o, w=0.06, seg=4):
    m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'
    o.modifiers.new('ws', 'WEIGHTED_NORMAL')
    bpy.ops.object.shade_smooth() if bpy.context.view_layer.objects.active == o else None
    for p in o.data.polygons: p.use_smooth = True

def add(kind, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), m=None, bev=0.06, **kw):
    getattr(bpy.ops.mesh, 'primitive_' + kind + '_add')(location=loc, rotation=rot, **kw)
    o = bpy.context.active_object; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    if m: o.data.materials.append(m)
    if bev and kind in ('cube', 'cylinder', 'cone'): bevel(o, bev)
    else:
        for p in o.data.polygons: p.use_smooth = True
    return o

def text(t, loc, size, m, rot=(math.radians(90), 0, math.radians(35))):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.active_object; o.data.body = t; o.data.size = size; o.data.extrude = 0.12; o.data.bevel_depth = 0.03
    o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.materials.append(m)
    return o

def home():
    add('cube', (0, 0, -0.25), (0.75, 0.65, 0.55), m=mat('w', STEEL2))
    add('cone', (0, 0, 0.62), (1.15, 1.0, 0.45), m=mat('r', EMBER), vertices=4, rot=(0, 0, math.radians(45)), bev=0)
    add('cube', (0.05, -0.66, -0.4), (0.18, 0.04, 0.32), m=mat('d', GOLD, 0.6, 0.25))
def upgrader():
    add('cylinder', (0, 0, 0), (1.05, 1.05, 0.18), rot=(math.radians(70), 0, 0), m=mat('g', STEEL2, 0.7, 0.3), vertices=48)
    add('cylinder', (0, -0.2, 0), (0.85, 0.85, 0.06), rot=(math.radians(70), 0, 0), m=mat('gd', STEEL), vertices=48)
    add('cube', (0.22, -0.34, 0.3), (0.09, 0.05, 0.5), rot=(0, math.radians(-40), 0), m=mat('n', EMBER, 0.2, 0.3, 0.6))
    add('uv_sphere', (0, -0.28, 0), (0.14, 0.14, 0.14), m=mat('c', GOLD, 0.8, 0.2))
def battle():
    add('cube', (0, 0, 0), (0.8, 0.22, 1.0), m=mat('s', STEEL2, 0.7, 0.3), bev=0.25)
    add('cube', (0, -0.18, 0.05), (0.18, 0.08, 0.85), m=mat('e', EMBER))
    add('cube', (0, -0.18, 0.25), (0.6, 0.08, 0.16), m=mat('e', EMBER))
def dice():
    for (x, z, r, c) in [(-0.45, -0.15, 20, WHITE), (0.5, 0.1, -25, EMBER)]:
        d = add('cube', (x, 0, z), (0.55, 0.55, 0.55), rot=(math.radians(15), 0, math.radians(r)), m=mat('dc' + str(x), c, 0.1, 0.25), bev=0.14)
        for px, pz in [(-0.2, 0.2), (0, 0), (0.2, -0.2)]:
            add('uv_sphere', (x + px * 0.9, -0.58, z + pz), (0.08, 0.05, 0.08), m=mat('pip', (0.05, 0.05, 0.06)))
def crash():
    add('cylinder', (0, 0, -0.1), (0.38, 0.38, 0.75), m=mat('rb', WHITE, 0.3, 0.3), vertices=32)
    add('cone', (0, 0, 0.95), (0.38, 0.38, 0.38), m=mat('rt', EMBER), vertices=32)
    add('uv_sphere', (0, -0.36, 0.2), (0.15, 0.06, 0.15), m=mat('win', BLUE, 0.2, 0.1, 0.6))
    for a in (0, 120, 240):
        add('cube', (0.42 * math.cos(math.radians(a)), 0.42 * math.sin(math.radians(a)), -0.75), (0.2, 0.05, 0.22), rot=(0, 0, math.radians(a)), m=mat('fin', RED))
    add('cone', (0, 0, -1.0), (0.25, 0.25, 0.3), rot=(math.pi, 0, 0), m=mat('fl', GOLD, 0, 0.5, 6), bev=0)
def mines():
    add('uv_sphere', (0, 0, -0.15), (0.8, 0.8, 0.8), m=mat('bomb', (0.08, 0.08, 0.1), 0.6, 0.25))
    add('cylinder', (0.35, 0, 0.72), (0.12, 0.12, 0.15), rot=(0, math.radians(30), 0), m=mat('cap', STEEL2, 0.8, 0.3))
    add('uv_sphere', (0.55, 0, 0.95), (0.16, 0.16, 0.16), m=mat('spark', GOLD, 0, 0.5, 8))
def fuse():
    add('cylinder', (0, 0, -0.2), (0.85, 0.85, 0.6), m=mat('pot', STEEL, 0.7, 0.35), vertices=40)
    add('cylinder', (0, 0, 0.35), (0.72, 0.72, 0.06), m=mat('goo', GREEN, 0, 0.3, 0.4), vertices=40, bev=0)
    add('torus', (0, 0, 0.38), (1, 1, 1), m=mat('rim', STEEL2, 0.8, 0.25), major_radius=0.82, minor_radius=0.09)
    for x in (-0.3, 0.25):
        add('uv_sphere', (x, -0.1, 0.55), (0.14, 0.14, 0.14), m=mat('goo', GREEN, 0, 0.3, 0.4))
def bonuses():
    add('cube', (0, 0, -0.25), (0.8, 0.8, 0.62), m=mat('box', EMBER), bev=0.08)
    add('cube', (0, 0, 0.42), (0.88, 0.88, 0.14), m=mat('lid', EMBER), bev=0.06)
    add('cube', (0, 0, 0.0), (0.16, 0.9, 0.8), m=mat('rib', GOLD, 0.6, 0.25), bev=0.03)
    add('cube', (0, 0, 0.0), (0.9, 0.16, 0.8), m=mat('rib', GOLD, 0.6, 0.25), bev=0.03)
    for r in (40, -40):
        add('torus', (0.18 * (1 if r > 0 else -1), 0, 0.68), (1, 0.5, 1), rot=(math.radians(90), 0, math.radians(r)), m=mat('rib', GOLD, 0.6, 0.25), major_radius=0.22, minor_radius=0.06)
def quests():
    add('cube', (0, 0, 0), (0.75, 0.08, 1.0), m=mat('board', STEEL2, 0.4, 0.4), bev=0.05)
    add('cube', (0, -0.09, 0.95), (0.3, 0.06, 0.12), m=mat('clip', GOLD, 0.8, 0.25), bev=0.03)
    for i, z in enumerate((0.45, 0.0, -0.45)):
        add('cube', (-0.4, -0.1, z), (0.14, 0.03, 0.14), m=mat('chk', GREEN if i < 2 else WHITE, 0.1, 0.3, 1.0 if i < 2 else 0))
        add('cube', (0.18, -0.1, z), (0.38, 0.03, 0.06), m=mat('line', WHITE))
def pass_():
    add('cylinder', (0, 0, 0.35), (0.6, 0.6, 0.5), m=mat('cup', GOLD, 0.9, 0.2), vertices=40)
    add('cylinder', (0, 0, -0.35), (0.1, 0.1, 0.3), m=mat('cup', GOLD, 0.9, 0.2))
    add('cube', (0, 0, -0.75), (0.5, 0.35, 0.12), m=mat('base', STEEL), bev=0.05)
    for x in (-0.65, 0.65):
        add('torus', (x, 0, 0.45), (1, 1, 1), rot=(math.radians(90), 0, 0), m=mat('cup', GOLD, 0.9, 0.2), major_radius=0.22, minor_radius=0.06)
def giveaways():
    add('cube', (0, 0, 0), (1.05, 0.08, 0.6), rot=(0, math.radians(-12), 0), m=mat('tk', EMBER), bev=0.06)
    text('★', (0, -0.12, 0.0), 0.7, mat('st', GOLD, 0.6, 0.25), rot=(math.radians(90), math.radians(-12), 0))
def faq():
    text('?', (0, 0, 0), 2.2, mat('q', EMBER), rot=(math.radians(90), 0, math.radians(20)))
def referrals():
    for x, c in [(-0.42, BLUE), (0.42, EMBER)]:
        add('uv_sphere', (x, 0, 0.45), (0.3, 0.3, 0.3), m=mat('h' + str(x), c, 0.2, 0.3))
        add('cylinder', (x, 0, -0.35), (0.42, 0.42, 0.45), m=mat('h' + str(x), c, 0.2, 0.3), vertices=32, bev=0.18)

ICONS = {'home': home, 'upgrader': upgrader, 'battle': battle, 'dice': dice, 'crash': crash, 'mines': mines, 'fuse': fuse,
         'bonuses': bonuses, 'quests': quests, 'pass': pass_, 'giveaways': giveaways, 'faq': faq, 'referrals': referrals}
only = os.environ.get('ONLY')
for name, build in ICONS.items():
    if only and name != only: continue
    reset(); MATS.clear(); build()
    bpy.context.scene.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    print('rendered', name)
