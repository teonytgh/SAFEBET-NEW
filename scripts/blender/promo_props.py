"""
Props for the home page's auto-promo block (2026-11-08): a gold-capped hourglass with ember sand and a parchment
scroll with gold rods — our own renders, transparent background.
  blender -b -P scripts/blender/promo_props.py -- public/promo
"""
import bpy, sys, math, os
from mathutils import Vector

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'public/promo'
os.makedirs(out, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 48
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = 512
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (0.05, 0.05, 0.07, 1); bg.inputs[1].default_value = 0.6
    return sc


def mat(name, color, metal=0.0, rough=0.4, trans=0.0, emit=None, emit_strength=0.0, ior=1.45):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['IOR'].default_value = ior
    if 'Transmission Weight' in b.inputs: b.inputs['Transmission Weight'].default_value = trans
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = emit_strength
    return m


def light(loc, energy, size=3, color=(1, 1, 1)):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = energy; d.size = size; d.color = color
    o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def camera(loc, target, lens=50):
    c = bpy.data.cameras.new('c'); c.lens = lens
    o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o


def smooth(o):
    for p in o.data.polygons: p.use_smooth = True


# ---------- Hourglass ----------
sc = reset()
gold = mat('gold', (1.0, 0.72, 0.22), metal=1, rough=0.22)
wood = mat('wood', (0.12, 0.045, 0.02), rough=0.45)
glass = mat('glass', (0.92, 0.95, 1.0), rough=0.03, trans=1.0, ior=1.45)
sand = mat('sand', (0.85, 0.16, 0.05), rough=0.85, emit=(1.0, 0.22, 0.04), emit_strength=0.35)
for z in (1.12, -1.12):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.82, depth=0.16, location=(0, 0, z), vertices=48)
    o = bpy.context.object; o.data.materials.append(wood); smooth(o)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.82, minor_radius=0.06, location=(0, 0, z + (0.09 if z > 0 else -0.09)))
    o = bpy.context.object; o.data.materials.append(gold); smooth(o)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=(0, 0, z + (0.17 if z > 0 else -0.17)))
    bpy.context.object.data.materials.append(gold)
for k in range(3):
    a = k * 2 * math.pi / 3 + 0.4
    bpy.ops.mesh.primitive_cylinder_add(radius=0.055, depth=2.2, location=(0.68 * math.cos(a), 0.68 * math.sin(a), 0), vertices=16)
    o = bpy.context.object; o.data.materials.append(gold); smooth(o)
# Glass bulbs: a lathe profile
prof = [(0.06, 0), (0.18, 0.08), (0.42, 0.32), (0.56, 0.6), (0.58, 0.82), (0.5, 0.98), (0.3, 1.04)]
verts, faces, seg = [], [], 48
pts = [(r, -z) for r, z in reversed(prof)] + [(r, z) for r, z in prof]
for i in range(seg):
    t = 2 * math.pi * i / seg
    for r, z in pts: verts.append((r * math.cos(t), r * math.sin(t), z))
n = len(pts)
for i in range(seg):
    j = (i + 1) % seg
    for k in range(n - 1): faces.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
me = bpy.data.meshes.new('bulb'); me.from_pydata(verts, [], faces)
o = bpy.data.objects.new('bulb', me); bpy.context.collection.objects.link(o); o.data.materials.append(glass); smooth(o)
mod = o.modifiers.new('s', 'SOLIDIFY'); mod.thickness = 0.02
# Sand: a pile below, the rest on top, a thin stream
bpy.ops.mesh.primitive_cone_add(radius1=0.5, radius2=0.04, depth=0.42, location=(0, 0, -0.78), vertices=48)
o = bpy.context.object; o.data.materials.append(sand); smooth(o)
bpy.ops.mesh.primitive_cone_add(radius1=0.06, radius2=0.42, depth=0.3, location=(0, 0, 0.42), vertices=48)
o = bpy.context.object; o.data.materials.append(sand); smooth(o)
bpy.ops.mesh.primitive_cylinder_add(radius=0.012, depth=0.95, location=(0, 0, -0.18), vertices=8)
bpy.context.object.data.materials.append(sand)
light((3, -3, 4), 420, 3); light((-4, -1, 1), 140, 4, (0.6, 0.75, 1)); light((0, 4, 2), 260, 3, (1, 0.6, 0.3))
camera((0.3, -6.2, 0.9), (0, 0, -0.02), lens=58)
sc.render.filepath = os.path.join(out, 'hourglass.png')
bpy.ops.render.render(write_still=True)

# ---------- Scroll ----------
sc = reset()
sc.render.resolution_x, sc.render.resolution_y = 900, 420
paper = mat('paper', (0.78, 0.6, 0.36), rough=0.9)
nt = paper.node_tree
bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
noise = nt.nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 7; noise.inputs['Detail'].default_value = 8
ramp = nt.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (0.52, 0.34, 0.16, 1); ramp.color_ramp.elements[1].color = (0.86, 0.7, 0.45, 1)
ramp.color_ramp.elements[0].position = 0.3; ramp.color_ramp.elements[1].position = 0.7
nt.links.new(noise.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
edge = mat('edge', (0.72, 0.5, 0.26), rough=0.8)
gold = mat('gold', (1.0, 0.72, 0.22), metal=1, rough=0.25)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
o = bpy.context.object; o.scale = (2.4, 1.0, 1); o.data.materials.append(paper)
bpy.ops.object.modifier_add(type='SUBSURF'); o.modifiers[-1].levels = 3; o.modifiers[-1].subdivision_type = 'SIMPLE'
d = o.modifiers.new('wave', 'WAVE'); d.height = 0.025; d.width = 0.9; d.speed = 0; d.use_x = True; d.use_y = False
for x in (-1.25, 1.25):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.16, depth=1.14, location=(x, 0, 0.1), rotation=(math.pi / 2, 0, 0), vertices=48)
    r = bpy.context.object; r.data.materials.append(paper); smooth(r)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=1.42, location=(x, 0, 0.1), rotation=(math.pi / 2, 0, 0), vertices=24)
    r = bpy.context.object; r.data.materials.append(gold); smooth(r)
    for y in (-0.73, 0.73):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.085, location=(x, y, 0.1))
        bpy.context.object.data.materials.append(gold); smooth(bpy.context.object)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.018, location=(x, -0.57, 0.1), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(edge)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.018, location=(x, 0.57, 0.1), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(edge)
light((1, -2, 5), 260, 4); light((-3, -3, 2), 90, 3, (1, 0.8, 0.6)); light((3, 2, 2), 60, 3, (0.7, 0.8, 1))
camera((0, -2.2, 5.8), (0, 0, 0), lens=50)
sc.render.filepath = os.path.join(out, 'scroll.png')
bpy.ops.render.render(write_still=True)
