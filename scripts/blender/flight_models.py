"""
Brainrot Flight (2026-11-09): every 3D model of the game, built procedurally and exported as .glb for Three.js.

  blender -b -P scripts/blender/flight_models.py -- <glb out dir> <blend out path> [preview.png]

Our own art — no BGaming assets: a cartoon biplane in BrainrotCrash red with our mascot (red top hat, yellow block face,
white headphones) in the cockpit, a launch carrier and a landing carrier, clouds, a rocket with its flame, ×2…×5 gold
tokens and the glass ring that holds a brainrot picture. Axes: Blender +X forward, +Z up, the camera looks from -Y
(glTF turns that into three.js +X forward, +Y up, camera on +Z). Low poly on purpose: a Telegram webview on Android.
"""
import bpy, bmesh, sys, os, math
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if len(argv) > 0 else 'public/flight'
BLEND = argv[1] if len(argv) > 1 else 'art/flight/flight_models.blend'
PREVIEW = argv[2] if len(argv) > 2 else None
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FONT = os.path.join(ROOT, 'scripts', 'blender', 'fonts', 'Unbounded-Black.ttf')
LOGO = os.path.join(ROOT, 'public', 'logo-bc.webp')
os.makedirs(OUT, exist_ok=True)
os.makedirs(os.path.dirname(BLEND), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- helpers ----------
MATS = {}


def mat(name, color, metal=0.0, rough=0.5, emit=None, strength=0.0, alpha=1.0):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    MATS[name] = m
    return m


def coll(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c


def put(obj, c, m=None, smooth=False, bevel=0.0):
    for uc in list(obj.users_collection):
        uc.objects.unlink(obj)
    c.objects.link(obj)
    if m is not None:
        obj.data.materials.clear()
        obj.data.materials.append(m)
    if smooth and obj.type == 'MESH':
        for p in obj.data.polygons:
            p.use_smooth = True
    if bevel > 0:
        mod = obj.modifiers.new('bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 2
    return obj


def box(c, name, size, loc, m, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return put(o, c, m, bevel=bevel)


def cyl(c, name, r, depth, loc, m, rot=(0, 0, 0), verts=16, r2=None, smooth=True):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object
    o.name = name
    return put(o, c, m, smooth=smooth)


def sphere(c, name, r, loc, m, scale=(1, 1, 1), sub=2):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=loc, subdivisions=sub)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return put(o, c, m, smooth=True)


def text(c, name, body, size, loc, m, extrude=0.08, rot=(math.pi / 2, 0, 0)):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.data.body = body
    o.data.size = size
    o.data.extrude = extrude
    o.data.resolution_u = 3
    o.data.align_x = 'CENTER'
    o.data.align_y = 'CENTER'
    if os.path.exists(FONT):
        o.data.font = bpy.data.fonts.load(FONT, check_existing=True)
    bpy.ops.object.convert(target='MESH')
    return put(o, c, m)


def decal(c, name, size, loc, rot):
    """The BC logo as a textured plane (alpha), facing the camera side."""
    if not os.path.exists(LOGO):
        return None
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    m = bpy.data.materials.new(name + 'Mat')
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(LOGO, check_existing=True)
    nt.links.new(tex.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tex.outputs['Alpha'], b.inputs['Alpha'])
    b.inputs['Roughness'].default_value = 0.4
    if hasattr(m, 'blend_method'):
        m.blend_method = 'CLIP'
    return put(o, c, m)


def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    for o in objs:
        for md in list(o.modifiers):
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    return o


# ---------- palette (BrainrotCrash) ----------
RED = mat('Red', (0.78, 0.06, 0.07), rough=0.35)
RED_DARK = mat('RedDark', (0.42, 0.03, 0.04), rough=0.45)
GOLD = mat('Gold', (1.0, 0.72, 0.18), metal=1.0, rough=0.25)
YELLOW = mat('Yellow', (1.0, 0.82, 0.12), rough=0.45)
WHITE = mat('White', (0.92, 0.92, 0.95), rough=0.4)
BLACK = mat('Black', (0.03, 0.03, 0.04), rough=0.6)
STEEL = mat('Steel', (0.42, 0.45, 0.5), metal=0.6, rough=0.45)
DECK = mat('Deck', (0.2, 0.22, 0.25), rough=0.8)
HULL = mat('Hull', (0.48, 0.51, 0.56), metal=0.2, rough=0.6)
STRIPE_W = mat('StripeW', (0.95, 0.95, 0.95), rough=0.7)
STRIPE_Y = mat('StripeY', (1.0, 0.78, 0.1), rough=0.7)
BLUE = mat('Blue', (0.12, 0.33, 0.9), rough=0.35)
GLASS = mat('Glass', (0.65, 0.85, 1.0), rough=0.1, alpha=0.35)
CLOUD = mat('Cloud', (0.93, 0.95, 1.0), rough=0.95)
FLAME = mat('Flame', (1.0, 0.45, 0.05), emit=(1.0, 0.5, 0.1), strength=6.0)
GLOW = mat('Glow', (1.0, 0.85, 0.3), emit=(1.0, 0.8, 0.3), strength=2.5)
TIRE = mat('Tire', (0.06, 0.06, 0.07), rough=0.8)

# ---------- the plane + our mascot pilot ----------
P = coll('Plane')
parts = []
# Fuselage: a lathe-like tapered body (cone segments) along +X.
parts.append(cyl(P, 'body_front', 0.42, 1.4, (0.9, 0, 0), RED, rot=(0, math.pi / 2, 0), verts=20, r2=0.5))
parts.append(cyl(P, 'body_mid', 0.5, 1.2, (-0.4, 0, 0.02), RED, rot=(0, math.pi / 2, 0), verts=20))
parts.append(cyl(P, 'body_tail', 0.5, 2.0, (-2.0, 0, 0.12), RED, rot=(0, -math.pi / 2, 0), verts=20, r2=0.14))
# Engine cowling and the spinner.
parts.append(cyl(P, 'cowl', 0.46, 0.36, (1.62, 0, 0), STEEL, rot=(0, math.pi / 2, 0), verts=24))
# Wings: upper and lower, with gold tips and struts.
parts.append(box(P, 'wing_low', (1.0, 4.6, 0.09), (0.55, 0, -0.32), RED, bevel=0.03))
parts.append(box(P, 'wing_up', (1.05, 5.0, 0.09), (0.7, 0, 0.82), RED, bevel=0.03))
for y in (-2.45, 2.45):
    parts.append(box(P, f'tip{y}', (1.06, 0.18, 0.1), (0.7, y, 0.82), GOLD, bevel=0.02))
    parts.append(box(P, f'tipL{y}', (1.01, 0.18, 0.1), (0.55, y * 0.94, -0.32), GOLD, bevel=0.02))
for y in (-1.6, 1.6):
    for x in (0.35, 1.0):
        parts.append(cyl(P, f'strut{x}{y}', 0.04, 1.1, (x, y, 0.25), STEEL, verts=8))
# Tail: fin and stabiliser.
parts.append(box(P, 'stab', (0.75, 1.9, 0.07), (-2.8, 0, 0.22), RED, bevel=0.02))
parts.append(box(P, 'fin', (0.8, 0.07, 0.85), (-2.85, 0, 0.62), RED, bevel=0.02))
parts.append(box(P, 'fin_tip', (0.5, 0.08, 0.2), (-2.95, 0, 0.98), GOLD, bevel=0.02))
# Landing gear.
for y in (-0.55, 0.55):
    parts.append(cyl(P, f'gear{y}', 0.035, 0.6, (0.75, y, -0.62), STEEL, rot=(0.35 * (1 if y > 0 else -1), 0, 0), verts=8))
    parts.append(cyl(P, f'wheel{y}', 0.2, 0.12, (0.75, y * 1.15, -0.9), TIRE, rot=(math.pi / 2, 0, 0), verts=18))
# Exhaust pipes and a gold stripe along the body.
parts.append(cyl(P, 'stripe', 0.505, 0.14, (0.15, 0, 0.0), GOLD, rot=(0, math.pi / 2, 0), verts=20))
for z in (-0.18, 0.18):
    parts.append(cyl(P, f'exhaust{z}', 0.05, 0.4, (1.25, -0.48, z), STEEL, rot=(0, math.pi / 2, 0), verts=8))
# Cockpit rim and windshield.
parts.append(cyl(P, 'rim', 0.38, 0.1, (-0.35, 0, 0.47), BLACK, verts=20))
windshield = box(P, 'windshield', (0.06, 0.6, 0.32), (0.05, 0, 0.66), GLASS, rot=(0, -0.45, 0))
body = join(parts, 'PlaneBody')
logos = [decal(P, 'LogoL', (0.85, 0.36), (-1.55, -0.47, 0.12), (math.pi / 2, 0, 0)),
         decal(P, 'LogoR', (0.85, 0.36), (-1.55, 0.47, 0.12), (math.pi / 2, 0, math.pi))]

# The pilot: our mascot — yellow block head, black eyes, a smile, white headphones, red top hat.
pil = []
pil.append(box(P, 'head', (0.46, 0.46, 0.46), (-0.35, 0, 0.88), YELLOW, bevel=0.04))
for y in (-0.1, 0.1):
    pil.append(box(P, f'eye{y}', (0.04, 0.07, 0.1), (-0.11, y, 0.95), BLACK))
pil.append(box(P, 'mouth', (0.04, 0.2, 0.06), (-0.11, 0, 0.8), BLACK))
pil.append(box(P, 'tongue', (0.045, 0.08, 0.04), (-0.105, 0.04, 0.78), RED))
for y in (-0.26, 0.26):
    pil.append(cyl(P, f'phone{y}', 0.14, 0.1, (-0.35, y, 0.88), WHITE, rot=(math.pi / 2, 0, 0), verts=16))
pil.append(box(P, 'band', (0.08, 0.56, 0.06), (-0.35, 0, 1.13), WHITE))
pil.append(box(P, 'brim', (0.64, 0.64, 0.05), (-0.35, 0, 1.13), RED, bevel=0.015))
pil.append(box(P, 'hat', (0.42, 0.42, 0.38), (-0.35, 0, 1.34), RED, bevel=0.03))
pil.append(box(P, 'hatband', (0.43, 0.43, 0.06), (-0.35, 0, 1.19), BLACK))
pil.append(box(P, 'scarf', (0.3, 0.42, 0.1), (-0.32, 0, 0.6), GOLD))
pilot = join(pil, 'Pilot')

# The propeller: its own object, pivot at the hub, spins around +X.
prop_parts = [cyl(P, 'spinner', 0.18, 0.34, (0, 0, 0), RED_DARK, rot=(0, math.pi / 2, 0), verts=16, r2=0.02)]
for a in (0, math.pi):
    prop_parts.append(box(P, f'blade{a}', (0.06, 0.16, 0.95), (-0.05, 0, 0.5), WHITE, rot=(0, 0, 0)))
    prop_parts[-1].rotation_euler = (a, 0, 0)
    bpy.context.view_layer.objects.active = prop_parts[-1]
    prop_parts[-1].select_set(True)
for o in prop_parts[1:]:
    # Blades around the hub: rotate their geometry, not the object.
    me = o.data
    for v in me.vertices:
        co = v.co.copy()
        ang = o.rotation_euler[0]
        v.co = Vector((co.x, co.y * math.cos(ang) - co.z * math.sin(ang), co.y * math.sin(ang) + co.z * math.cos(ang)))
    o.rotation_euler = (0, 0, 0)
prop = join(prop_parts, 'Propeller')
prop.location = (1.92, 0, 0)

# Everything of the plane under one empty, so three.js gets one scene.
bpy.ops.object.empty_add(location=(0, 0, 0))
plane_root = bpy.context.object
plane_root.name = 'Plane'
put(plane_root, P)
for o in [body, pilot, prop, windshield] + [l for l in logos if l]:
    o.parent = plane_root

# ---------- carriers ----------
def carrier(name, landing):
    C = coll(name)
    p = []
    L, W = 60.0, 11.0
    # Hull: a long box with a pointed bow, a red waterline.
    p.append(box(C, 'hull', (L * 0.86, W * 0.78, 4.2), (-L * 0.04, 0, -2.4), HULL, bevel=0.3))
    # The bow: a wedge from the hull's front face to a point under the deck's front edge.
    x0, x1, hy, zt, zb = L * 0.39, L * 0.5, W * 0.39, -0.3, -4.5
    me = bpy.data.meshes.new('bow')
    me.from_pydata([(x0, -hy, zt), (x0, hy, zt), (x0, hy, zb), (x0, -hy, zb), (x1, 0, zt), (x1 - 2.5, 0, zb)], [],
                   [(0, 1, 2, 3), (0, 4, 1), (1, 4, 5, 2), (3, 2, 5), (0, 3, 5, 4)])
    me.update()
    bow = bpy.data.objects.new('bow', me)
    C.objects.link(bow)
    bow.data.materials.append(HULL)
    p.append(bow)
    p.append(box(C, 'waterline', (L * 0.86, W * 0.8, 0.5), (-L * 0.04, 0, -4.3), RED))
    # Flight deck (wider than the hull) and its markings.
    p.append(box(C, 'deck', (L, W, 0.35), (0, 0, 0), DECK))
    for i in range(12):
        x = -L * 0.45 + i * (L * 0.9 / 11)
        p.append(box(C, f'dash{i}', (2.2, 0.28, 0.03), (x, 0, 0.19), STRIPE_W))
    p.append(box(C, 'edgeL', (L * 0.98, 0.18, 0.03), (0, -W * 0.46, 0.19), STRIPE_Y))
    p.append(box(C, 'edgeR', (L * 0.98, 0.18, 0.03), (0, W * 0.46, 0.19), STRIPE_Y))
    # The island with its mast and radar.
    p.append(box(C, 'island', (8.0, 2.6, 5.0), (-6, W * 0.38, 2.6), HULL, bevel=0.15))
    p.append(box(C, 'bridge', (6.5, 2.7, 1.2), (-6, W * 0.38, 4.9), mat('Window', (0.08, 0.12, 0.2), rough=0.2)))
    p.append(cyl(C, 'mast', 0.15, 4.0, (-6, W * 0.38, 7.5), STEEL, verts=8))
    p.append(box(C, 'radar', (0.2, 2.2, 0.6), (-6, W * 0.38, 9.2), STEEL))
    p.append(box(C, 'flagpost', (0.3, 0.3, 0.3), (-6, W * 0.38, 9.7), RED))
    if landing:
        # A landing target: a gold ring and the arresting wires.
        bpy.ops.mesh.primitive_torus_add(major_radius=3.4, minor_radius=0.22, location=(L * 0.08, 0, 0.2))
        ring = bpy.context.object
        put(ring, C, GOLD)
        p.append(ring)
        for i in range(4):
            p.append(cyl(C, f'wire{i}', 0.06, W * 0.8, (-L * 0.18 + i * 2.2, 0, 0.24), STEEL, rot=(math.pi / 2, 0, 0), verts=6))
        p.append(text(C, 'mark', 'BC', 3.2, (L * 0.08, 0, 0.2), STRIPE_W, extrude=0.02, rot=(0, 0, -math.pi / 2)))
    else:
        # The catapult track and a blast shield at the launch end.
        p.append(box(C, 'catapult', (L * 0.45, 0.5, 0.04), (-L * 0.2, 0, 0.2), STRIPE_Y))
        p.append(box(C, 'shield', (0.3, 4.0, 2.0), (-L * 0.42, 0, 1.1), STEEL, rot=(0, -0.6, 0)))
    # Deck lights along the edges (emissive dots: glow without a light).
    for i in range(10):
        x = -L * 0.45 + i * (L * 0.9 / 9)
        for y in (-W * 0.49, W * 0.49):
            p.append(box(C, f'lamp{i}{y}', (0.25, 0.25, 0.12), (x, y, 0.22), GLOW))
    hull = join(p, name)
    logo = decal(C, name + 'Logo', (9, 3.8), (-12, -W * 0.392, -1.8), (math.pi / 2, 0, 0))
    if logo:
        logo.parent = hull
    return C


carrier('CarrierLaunch', False)
carrier('CarrierLand', True)

# ---------- clouds: three puffs ----------
CL = coll('Clouds')
import random
random.seed(7)
for n in range(3):
    puffs = []
    for i in range(6 + n * 2):
        r = random.uniform(1.4, 2.6)
        puffs.append(sphere(CL, f'puff{n}{i}', r, (i * 1.7 - (6 + n * 2) * 0.85 + random.uniform(-0.4, 0.4), random.uniform(-1, 1), random.uniform(0, 1.2) + (0.6 if 1 < i < 5 + n else 0)), CLOUD, sub=2))
    join(puffs, f'Cloud{n + 1}')

# ---------- rocket ----------
R = coll('Rocket')
rp = [cyl(R, 'tube', 0.32, 3.0, (0, 0, 0), WHITE, rot=(0, math.pi / 2, 0), verts=16),
      cyl(R, 'nose', 0.32, 1.0, (2.0, 0, 0), RED, rot=(0, math.pi / 2, 0), verts=16, r2=0.02),
      cyl(R, 'band', 0.33, 0.3, (0.7, 0, 0), RED, rot=(0, math.pi / 2, 0), verts=16),
      cyl(R, 'nozzle', 0.26, 0.4, (-1.7, 0, 0), STEEL, rot=(0, -math.pi / 2, 0), verts=16, r2=0.34)]
for a in range(4):
    f = box(R, f'fin{a}', (0.8, 0.06, 0.6), (-1.15, 0, 0.45), RED)
    f.rotation_euler = (a * math.pi / 2, 0, 0)
    bpy.context.view_layer.objects.active = f
    bpy.ops.object.select_all(action='DESELECT')
    f.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    rp.append(f)
rocket = join(rp, 'RocketBody')
flame = cyl(R, 'RocketFlame', 0.24, 1.6, (-2.7, 0, 0), FLAME, rot=(0, math.pi / 2, 0), verts=12, r2=0.02)
bpy.ops.object.empty_add(location=(0, 0, 0))
rroot = bpy.context.object
rroot.name = 'Rocket'
put(rroot, R)
rocket.parent = rroot
flame.parent = rroot

# ---------- ×2…×5 tokens and the brainrot ring ----------
T = coll('Tokens')
for m in (2, 3, 4, 5):
    disc = cyl(T, f'disc{m}', 1.0, 0.25, (0, 0, 0), GOLD, rot=(math.pi / 2, 0, 0), verts=32)
    rim = None
    bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.12, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    rim = bpy.context.object
    put(rim, T, RED)
    label = text(T, f'lab{m}', f'x{m}', 0.95, (0, -0.16, -0.04), RED_DARK, extrude=0.05)
    tok = join([disc, rim, label], f'Mult{m}')
    tok.location = (m * 3.0, 0, 0)

# The pickup ring: a gold torus with a dark glass disc behind the brainrot's picture (the picture is a texture in three.js).
bpy.ops.mesh.primitive_torus_add(major_radius=1.25, minor_radius=0.1, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0), major_segments=40)
ring = bpy.context.object
put(ring, T, GOLD)
back = cyl(T, 'back', 1.2, 0.06, (0, 0.08, 0), mat('RingBack', (0.25, 0.05, 0.08), rough=0.6, alpha=0.75), rot=(math.pi / 2, 0, 0), verts=32)
pickup = join([ring, back], 'Pickup')
pickup.location = (-3, 0, 0)

# ---------- export ----------
def export(collection_name, file):
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.collections[collection_name].all_objects:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, file), export_format='GLB', use_selection=True, export_apply=True)


export('Plane', 'plane.glb')
export('CarrierLaunch', 'carrier-launch.glb')
export('CarrierLand', 'carrier-land.glb')
export('Clouds', 'clouds.glb')
export('Rocket', 'rocket.glb')
export('Tokens', 'tokens.glb')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))

# ---------- a preview render for review ----------
if PREVIEW:
    for name, ox in (('CarrierLaunch', 0), ('CarrierLand', 0)):
        pass
    # Lay the pieces out for one picture.
    bpy.data.objects['Plane'].location = (0, 0, 6)
    bpy.data.objects['Rocket'].location = (10, 0, 7)
    bpy.data.objects['CarrierLand'].location = (0, 30, -2)
    for i, n in enumerate(('Cloud1', 'Cloud2', 'Cloud3')):
        bpy.data.objects[n].location = (-18 + i * 9, 25, 14)
    for m in (2, 3, 4, 5):
        bpy.data.objects[f'Mult{m}'].location = (-8 + m * 2.6, 0, 11)
    bpy.data.objects['Pickup'].location = (-6, 0, 6)
    bpy.data.collections['CarrierLaunch'].hide_render = True
    cam = bpy.data.cameras.new('cam')
    co = bpy.data.objects.new('cam', cam)
    scene.collection.objects.link(co)
    co.location = (2, -34, 12)
    co.rotation_euler = (Vector((0, 8, 4)) - co.location).to_track_quat('-Z', 'Y').to_euler()
    cam.lens = 30
    scene.camera = co
    sun = bpy.data.lights.new('sun', 'SUN')
    sun.energy = 3.5
    so = bpy.data.objects.new('sun', sun)
    scene.collection.objects.link(so)
    so.rotation_euler = (0.8, 0.2, 0.6)
    w = bpy.data.worlds.new('w')
    scene.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (0.25, 0.45, 0.8, 1)
    bg.inputs[1].default_value = 0.8
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 1280, 720
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)

    # CLOSEUPS for review: the plane, the rocket, the landing carrier.
    for name, loc, tgt, lens in (('plane', (4, -9, 8.5), (0, 0, 6.3), 40), ('rocket', (12, -6, 8), (10, 0, 7), 45), ('carrier', (40, -40, 15), (0, 30, -2), 30)):
        co.location = loc
        co.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        cam.lens = lens
        scene.render.resolution_x, scene.render.resolution_y = 960, 540
        scene.render.filepath = PREVIEW.replace('.png', f'_{name}.png')
        bpy.ops.render.render(write_still=True)
