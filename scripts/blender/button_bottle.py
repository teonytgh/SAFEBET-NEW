"""«Кнопка» and «Бутылочка» art (2026-11-12): our own renders, transparent background.
blender -b -P scripts/blender/button_bottle.py → public/games/button-up.webp, button-down.webp, bottle.webp"""
import bpy, math, os, subprocess
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'games')
os.makedirs(OUT, exist_ok=True)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    try:
        s.render.engine = 'BLENDER_EEVEE_NEXT'
    except TypeError:
        s.render.engine = 'BLENDER_EEVEE'
    s.render.film_transparent = True
    s.render.resolution_x = s.render.resolution_y = 768
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (0.05, 0.05, 0.08, 1); bg.inputs[1].default_value = 0.6
    return s

def mat(name, color, metal=0.0, rough=0.3, emit=None, trans=0.0, ior=1.45, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    if trans:
        p.inputs['Transmission Weight'].default_value = trans
        p.inputs['IOR'].default_value = ior
    if coat:
        p.inputs['Coat Weight'].default_value = coat
    if emit:
        p.inputs['Emission Color'].default_value = (*emit[0], 1)
        p.inputs['Emission Strength'].default_value = emit[1]
    return m

def light(kind, loc, energy, size=2, color=(1, 1, 1)):
    d = bpy.data.lights.new(kind, kind); d.energy = energy; d.color = color
    if kind == 'AREA': d.size = size
    o = bpy.data.objects.new(kind, d); bpy.context.collection.objects.link(o); o.location = loc
    c = o.constraints.new('TRACK_TO'); c.target = bpy.data.objects.get('target'); c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    return o

def camera(loc, lens=50):
    cam = bpy.data.cameras.new('cam'); cam.lens = lens
    o = bpy.data.objects.new('cam', cam); bpy.context.collection.objects.link(o); o.location = loc
    c = o.constraints.new('TRACK_TO'); c.target = bpy.data.objects.get('target'); c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    bpy.context.scene.camera = o

def target(z=0):
    t = bpy.data.objects.new('target', None); bpy.context.collection.objects.link(t); t.location = (0, 0, z)

def render(name):
    p = os.path.abspath(os.path.join(OUT, name + '.png'))
    bpy.context.scene.render.filepath = p
    bpy.ops.render.render(write_still=True)
    subprocess.run(['python3', '-c', f"from PIL import Image; im=Image.open('{p}'); im=im.crop(im.getbbox()); im.save('{p[:-4]}.webp','WEBP',quality=88,method=6)"], check=True)
    os.remove(p)

def smooth(o):
    for poly in o.data.polygons: poly.use_smooth = True

# ---------- The button ----------
for pressed in (False, True):
    reset(); target(0.2)
    red = mat('red', (0.62, 0.01, 0.025), rough=0.2, coat=1.0)
    steel = mat('steel', (0.18, 0.18, 0.21), metal=1.0, rough=0.28)
    gold = mat('gold', (1.0, 0.68, 0.18), metal=1.0, rough=0.22)
    glow = mat('glow', (1, 0.3, 0.2), emit=((1.0, 0.25, 0.15), 6))
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=1.45, depth=0.35, location=(0, 0, 0)); base = bpy.context.object; base.data.materials.append(steel); smooth(base)
    bpy.ops.object.modifier_add(type='BEVEL'); base.modifiers[-1].width = 0.08; base.modifiers[-1].segments = 4
    bpy.ops.mesh.primitive_torus_add(major_radius=1.22, minor_radius=0.07, location=(0, 0, 0.19)); ring = bpy.context.object; ring.data.materials.append(gold); smooth(ring)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.06, minor_radius=0.035, location=(0, 0, 0.2)); g = bpy.context.object; g.data.materials.append(glow); smooth(g)
    h = 0.12 if pressed else 0.42
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=1.0, depth=h, location=(0, 0, 0.18 + h / 2)); cap = bpy.context.object; cap.data.materials.append(red); smooth(cap)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=1.0, location=(0, 0, 0.18 + h)); dome = bpy.context.object; dome.scale = (1, 1, 0.32); dome.data.materials.append(red); smooth(dome)
    camera((0, -5.2, 4.4), 50)
    light('AREA', (-3, -3, 5), 900, 4)
    light('AREA', (3, 1, 3), 300, 3, (1, 0.8, 0.7))
    light('POINT', (0, -1.5, 3.2), 120)
    render('button-down' if pressed else 'button-up')

# ---------- The bottle (seen from above: it spins on the table) ----------
reset(); target(0)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = 96
sc.cycles.use_denoising = True
sc.cycles.device = 'CPU'
glass = mat('glass', (1.0, 0.62, 0.15), rough=0.02, trans=1.0, ior=1.5)
liquid = mat('liquid', (0.9, 0.35, 0.05), rough=0.15, emit=((1.0, 0.45, 0.1), 0.4))
capm = mat('cap', (0.85, 0.06, 0.08), metal=0.6, rough=0.25)
label = mat('label', (0.7, 0.02, 0.04), rough=0.35, coat=0.6)
# A bottle lying along +Y: body, shoulder, neck, cap.
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.42, depth=1.6, location=(0, -0.3, 0), rotation=(math.pi / 2, 0, 0)); b = bpy.context.object; b.data.materials.append(glass); smooth(b)
bpy.ops.object.modifier_add(type='BEVEL'); b.modifiers[-1].width = 0.12; b.modifiers[-1].segments = 6
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.36, depth=1.4, location=(0, -0.32, 0), rotation=(math.pi / 2, 0, 0)); l = bpy.context.object; l.data.materials.append(liquid); smooth(l)
bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.42, radius2=0.16, depth=0.5, location=(0, 0.75, 0), rotation=(-math.pi / 2, 0, 0)); sh = bpy.context.object; sh.data.materials.append(glass); smooth(sh)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.16, depth=0.55, location=(0, 1.25, 0), rotation=(math.pi / 2, 0, 0)); nk = bpy.context.object; nk.data.materials.append(glass); smooth(nk)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.19, depth=0.14, location=(0, 1.55, 0), rotation=(math.pi / 2, 0, 0)); cp = bpy.context.object; cp.data.materials.append(capm); smooth(cp)
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.43, depth=0.6, location=(0, -0.35, 0), rotation=(math.pi / 2, 0, 0)); lb = bpy.context.object; lb.data.materials.append(label); smooth(lb)
camera((0, 0.0, 7.5), 50)
bpy.data.objects['cam'].location = (0, 0.6, 7.5)
light('AREA', (-2.5, -1.5, 5), 700, 4)
light('AREA', (2.5, 2, 4), 350, 3, (1, 0.85, 0.7))
render('bottle')
subprocess.run(['python3', '-c', f"from PIL import Image; p='{os.path.abspath(os.path.join(OUT, 'bottle.webp'))}'; im=Image.open(p).rotate(180, expand=True); im.save(p,'WEBP',quality=88,method=6)"], check=True)
print('done')
