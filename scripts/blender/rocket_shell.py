"""BrainrotCrash «rocket» art (2026-11-09, the owner: «проект внутри ракеты», capsules for the upgrader's slots).

    blender -b --factory-startup --python scripts/blender/rocket_shell.py -- <out dir (PNG)>

Writes PNGs (alpha), then scripts/blender/rocket_post.py turns them into public/rocket/*.webp:
  capsule-pad.png   a short red capsule on a small launch pad — the upgrader's stake slot; its porthole is a HOLE
                    (holdout), the page puts the brainrot and the rarity glow behind it
  capsule-fly.png   the same capsule lifting off, a flame under the nozzle — the target slot
  nose.png          the app's rocket nose: a wide red ogive with gold bands, rivets and the BC mark (top of every page)
  tail.png          the app's rocket tail: fins on both sides, the nozzle and its flame (bottom of every page)
  capsule.json      the porthole's centre and radius in each capsule picture, as fractions of its width/height
"""
import json
import math
import os
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(A[0] if A else '/tmp/rocket')
os.makedirs(OUT, exist_ok=True)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LOGO = os.path.join(ROOT, 'public', 'logo-bc-256.webp')


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 128
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'AgX'
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.02, 0.02, 0.03, 1)
    return sc


def mat(name, col, rough=0.3, metal=0.0, coat=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    return m


def mats():
    return {
        'red': mat('red', (0.62, 0.02, 0.025), 0.28, 0.0, 1.0),
        'gold': mat('gold', (1.0, 0.62, 0.16), 0.22, 1.0),
        'steel': mat('steel', (0.10, 0.11, 0.14), 0.35, 0.9),
        'lamp': mat('lamp', (0.2, 0.05, 0.02), 0.4, emit=(1.0, 0.45, 0.1), strength=6),
    }


def put(o, m):
    o.data.materials.clear()
    o.data.materials.append(m)
    return o


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def lathe(name, prof, m, seg=96, sx=1.0):
    me = bpy.data.meshes.new(name)
    v, f = [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for r, z in prof:
            v.append((r * math.cos(a) * sx, r * math.sin(a), z))
    n = len(prof)
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(n - 1):
            f.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    smooth(o)
    o.modifiers.new('sub', 'SUBSURF').levels = 2
    return put(o, m)


def torus(z, R, r, m, sx=1.0):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=(0, 0, z), major_segments=96, minor_segments=16)
    o = smooth(bpy.context.object)
    o.scale = (sx, 1, 1)
    return put(o, m)


def rivets(z, R, n, m, sx=1.0, front_only=False):
    for i in range(n):
        a = 2 * math.pi * i / n
        x, y = R * math.cos(a) * sx, R * math.sin(a)
        if front_only and y > 0.2:
            continue
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.035, location=(x, y, z), segments=12, ring_count=8)
        put(bpy.context.object, m)


def image_mat(path, name, strength=1.0):
    img = bpy.data.images.load(path)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for nd in list(nt.nodes):
        nt.nodes.remove(nd)
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    tex.extension = 'CLIP'
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Strength'].default_value = strength
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tex.outputs['Color'], em.inputs['Color'])
    nt.links.new(tex.outputs['Alpha'], mx.inputs['Fac'])
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs['Surface'])
    return m, img.size[0] / max(1, img.size[1])


def holdout():
    m = bpy.data.materials.new('hole')
    m.use_nodes = True
    nt = m.node_tree
    for nd in list(nt.nodes):
        nt.nodes.remove(nd)
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    h = nt.nodes.new('ShaderNodeHoldout')
    nt.links.new(h.outputs[0], o.inputs['Surface'])
    return m


def flame_mat(strength=2.4):
    fm = bpy.data.materials.new('flame')
    fm.use_nodes = True
    nt = fm.node_tree
    for nd in list(nt.nodes):
        nt.nodes.remove(nd)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    e = nt.nodes.new('ShaderNodeEmission')
    lw = nt.nodes.new('ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.45
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (1.0, 0.55, 0.1, 1)
    ramp.color_ramp.elements[1].color = (0.9, 0.08, 0.01, 1)
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lw.outputs['Facing'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], e.inputs['Color'])
    e.inputs['Strength'].default_value = strength
    nt.links.new(lw.outputs['Facing'], mx.inputs['Fac'])
    nt.links.new(e.outputs[0], mx.inputs[1])
    nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs['Surface'])
    return fm


def lights(target=(0, 0, 1.0)):
    def light(loc, energy, col, size):
        L = bpy.data.lights.new('L', 'AREA')
        L.energy = energy
        L.color = col
        L.size = size
        ob = bpy.data.objects.new('L', L)
        ob.location = loc
        bpy.context.collection.objects.link(ob)
        ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

    light((-4, -5, 5), 900, (1, 0.93, 0.85), 4)
    light((5, -2, 3), 450, (0.55, 0.7, 1.0), 3)
    light((0, 4, 6), 700, (1, 0.5, 0.3), 4)


def ortho(sc, center, scale, w, h):
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = scale
    c = bpy.data.objects.new('cam', cam)
    bpy.context.collection.objects.link(c)
    c.location = (center[0], -20, center[1])
    c.rotation_euler = (math.radians(90), 0, 0)
    sc.camera = c
    sc.render.resolution_x, sc.render.resolution_y = w, h
    return c


def render(sc, name):
    sc.render.filepath = os.path.join(OUT, name)
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- capsules (short: the owner «длину чуть укорочить»)
PZ, PR = 1.0, 0.6
info = {}
for kind in ('pad', 'fly'):
    sc = reset()
    M = mats()
    lift = 0.75 if kind == 'fly' else 0.0
    prof = [(0.0, 0.0), (0.82, 0.0), (0.95, 0.12), (1.0, 0.36), (1.0, 1.45), (0.92, 1.85), (0.7, 2.2), (0.42, 2.48), (0.18, 2.64), (0.0, 2.7)]
    parts = []
    parts.append(lathe('hull', prof, M['red']))
    parts.append(torus(0.36, 1.0, 0.06, M['gold']))
    parts.append(torus(1.6, 0.97, 0.055, M['gold']))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, location=(0, 0, 2.69))
    parts.append(put(smooth(bpy.context.object), M['gold']))
    for k in range(3):
        a = math.radians(90 + 120 * k)
        me = bpy.data.meshes.new('fin')
        fv = [(0.9, -0.05, 0.0), (1.6, -0.05, -0.3), (1.5, -0.05, 0.18), (0.95, -0.05, 0.95),
              (0.9, 0.05, 0.0), (1.6, 0.05, -0.3), (1.5, 0.05, 0.18), (0.95, 0.05, 0.95)]
        me.from_pydata(fv, [], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)])
        f = bpy.data.objects.new('fin', me)
        bpy.context.collection.objects.link(f)
        f.rotation_euler = (0, 0, a)
        f.modifiers.new('bev', 'BEVEL').width = 0.02
        parts.append(put(f, M['steel']))
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.6, radius2=0.38, depth=0.4, location=(0, 0, -0.18), end_fill_type='NOTHING')
    noz = put(smooth(bpy.context.object), M['steel'])
    noz.modifiers.new('sol', 'SOLIDIFY').thickness = 0.04
    parts.append(noz)
    # Porthole: a gold bezel with rivets around a HOLE.
    bpy.ops.mesh.primitive_torus_add(major_radius=PR, minor_radius=0.085, location=(0, -1.03, PZ), rotation=(math.pi / 2, 0, 0), major_segments=64)
    parts.append(put(smooth(bpy.context.object), M['gold']))
    for i in range(12):
        a = 2 * math.pi * i / 12
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.03, location=(PR * math.cos(a), -1.12, PZ + PR * math.sin(a)), segments=12, ring_count=8)
        parts.append(put(bpy.context.object, M['steel']))
    bpy.ops.mesh.primitive_circle_add(vertices=64, radius=PR, fill_type='NGON', location=(0, -1.02, PZ), rotation=(math.pi / 2, 0, 0))
    parts.append(put(bpy.context.object, holdout()))
    # The BC mark on the nose.
    lm, la = image_mat(LOGO, 'logo')
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.93, 1.98), rotation=(math.radians(62), 0, 0))
    lg = bpy.context.object
    lg.scale = (0.72, 0.72 / la, 1)
    parts.append(put(lg, lm))
    if kind == 'fly':
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.4, radius2=0.0, depth=1.1, location=(0, 0, -0.93), rotation=(math.pi, 0, 0))
        fl = put(smooth(bpy.context.object), flame_mat())
        fl.modifiers.new('sub', 'SUBSURF').levels = 2
        parts.append(fl)
        for o in parts:
            o.location.z += lift
    else:
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=1.75, depth=0.2, location=(0, 0, -0.5), rotation=(0, 0, math.pi / 8))
        pad = put(bpy.context.object, M['steel'])
        pad.modifiers.new('bev', 'BEVEL').width = 0.04
        t = torus(-0.4, 1.5, 0.03, M['gold'])
        t.scale = (1, 1, 0.5)
        for i in range(8):
            a = 2 * math.pi * (i + 0.5) / 8
            bpy.ops.mesh.primitive_cube_add(size=0.11, location=(1.58 * math.cos(a), 1.58 * math.sin(a), -0.39))
            put(bpy.context.object, M['lamp'])
    lights()
    # Frame: the same box for both, so the two slots line up (x −1.8…1.8, z −0.75…3.45).
    W, H = 400, 466
    cx, cz, scale = 0, 1.35, 3.6 * 1.0
    cam = ortho(sc, (cx, cz), scale * max(1, H / W), W, H)
    render(sc, f'capsule-{kind}.png')
    p = world_to_camera_view(sc, cam, Vector((0, -1.03, PZ + lift)))
    e = world_to_camera_view(sc, cam, Vector((PR, -1.03, PZ + lift)))
    info[kind] = {'x': round(p.x, 4), 'y': round(1 - p.y, 4), 'r': round(e.x - p.x, 4)}

with open(os.path.join(OUT, 'capsule.json'), 'w') as f:
    json.dump(info, f, indent=1)

# ---------------------------------------------------------------- the app's nose (wide, flat) and tail
SX = 4.2  # the tail is stretched sideways: the page is much wider than a rocket
NSX = 3.3  # the nose a little less, so it keeps a point (the owner's drawing: an arch over the whole app)
sc = reset()
M = mats()
prof = [(1.0, 0.0), (0.99, 0.25), (0.94, 0.6), (0.84, 1.0), (0.68, 1.4), (0.46, 1.78), (0.22, 2.08), (0.0, 2.2)]
lathe('nose', [(0.0, 0.0)] + prof, M['red'], seg=128, sx=NSX)
torus(0.08, 1.0, 0.05, M['gold'], sx=NSX)
torus(1.0, 0.84, 0.04, M['gold'], sx=NSX)
rivets(0.08, 1.035, 56, M['steel'], sx=NSX, front_only=True)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.1, location=(0, 0, 2.2))
put(smooth(bpy.context.object), M['gold'])
lm, la = image_mat(LOGO, 'logo', 1.05)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.98, 0.52), rotation=(math.radians(84), 0, 0))
lg = bpy.context.object
lg.scale = (1.5, 1.5 / la, 1)
put(lg, lm)
lights((0, 0, 0.8))
ortho(sc, (0, 1.1), 7.0, 1200, 200)
sc.render.resolution_y = int(1200 * 2.4 / 7.0)
render(sc, 'nose.png')

sc = reset()
M = mats()
# Tail: a short hull skirt, a big nozzle in the middle, two side fins, the flame.
lathe('skirt', [(0.0, 0.5), (1.0, 0.5), (1.0, 0.2), (0.9, 0.0), (0.0, 0.0)], M['red'], seg=128, sx=SX)
torus(0.5, 1.0, 0.05, M['gold'], sx=SX)
rivets(0.42, 1.03, 64, M['steel'], sx=SX, front_only=True)
bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.62, radius2=0.42, depth=0.45, location=(0, 0, -0.2), end_fill_type='NOTHING')
noz = put(smooth(bpy.context.object), M['steel'])
noz.modifiers.new('sol', 'SOLIDIFY').thickness = 0.04
torus(-0.42, 0.62, 0.04, M['gold'])
for side in (-1, 1):
    me = bpy.data.meshes.new('fin')
    x0 = SX * 0.92
    fv = [(x0 - 0.9, -0.08, 0.5), (x0 + 0.35, -0.08, -0.65), (x0 + 0.3, -0.08, -0.15), (x0 - 0.1, -0.08, 0.5),
          (x0 - 0.9, 0.08, 0.5), (x0 + 0.35, 0.08, -0.65), (x0 + 0.3, 0.08, -0.15), (x0 - 0.1, 0.08, 0.5)]
    fv = [(x * side, y, z) for x, y, z in fv]
    faces = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
    if side < 0:
        faces = [tuple(reversed(f)) for f in faces]
    me.from_pydata(fv, [], faces)
    f = bpy.data.objects.new('fin', me)
    bpy.context.collection.objects.link(f)
    f.modifiers.new('bev', 'BEVEL').width = 0.03
    put(f, M['red'])
    bpy.ops.mesh.primitive_cube_add(size=1, location=(side * (x0 - 0.5), -0.1, 0.48))
    st = bpy.context.object
    st.scale = (0.8, 0.02, 0.04)
    put(st, M['gold'])
bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.42, radius2=0.0, depth=1.0, location=(0, 0, -0.93), rotation=(math.pi, 0, 0))
fl = put(smooth(bpy.context.object), flame_mat())
fl.modifiers.new('sub', 'SUBSURF').levels = 2
lights((0, 0, 0))
ortho(sc, (0, -0.35), 8.6, 1200, 200)
sc.render.resolution_y = int(1200 * 1.95 / 8.6)
render(sc, 'tail.png')
