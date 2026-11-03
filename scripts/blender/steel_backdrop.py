"""
«Сталь» backdrop: our own dusk scene for the draft skin's page background (the owner: «задний фон как у кейсера» —
the layout idea, not their photo). A sandy yard at sunset with stacked cargo crates, a container, concrete blocks,
a fence and a water tower against a warm hazy sky, shot with a shallow depth of field so it reads as a soft blur
behind the panels.

Run:  blender -b -P scripts/blender/steel_backdrop.py -- out.png
Then  python3 scripts/blender/steel_backdrop_post.py out.png public/skin/steel-bg.webp
"""
import math
import random
import sys

import bpy
from mathutils import Vector

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/steel_bg.png'
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.render.resolution_x = 1280
scene.render.resolution_y = 800
scene.render.film_transparent = False
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'


def mat(name, color, rough=0.8, metal=0.0, emit=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if emit:
        bsdf.inputs['Emission Color'].default_value = (*emit[0], 1)
        bsdf.inputs['Emission Strength'].default_value = emit[1]
    return m


def box(loc, size, material, rot=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    o.rotation_euler.z = rot
    bpy.ops.object.transform_apply(scale=True)
    bev = o.modifiers.new('bevel', 'BEVEL')
    bev.width = min(size) * 0.06
    bev.segments = 2
    o.data.materials.append(material)
    return o


def cyl(loc, r, h, material, verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc)
    o = bpy.context.object
    o.data.materials.append(material)
    return o


sand = mat('sand', (0.42, 0.33, 0.24), 0.95)
concrete = mat('concrete', (0.35, 0.34, 0.33), 0.9)
crate_g = mat('crate_g', (0.12, 0.16, 0.1), 0.6, 0.2)
crate_r = mat('crate_r', (0.32, 0.06, 0.04), 0.55, 0.2)
crate_b = mat('crate_b', (0.06, 0.09, 0.16), 0.55, 0.2)
container = mat('container', (0.22, 0.12, 0.06), 0.5, 0.4)
steel = mat('steel', (0.2, 0.2, 0.22), 0.4, 0.8)
lamp = mat('lamp', (1, 0.6, 0.3), 0.3, 0, ((1, 0.55, 0.25), 25))

# Ground: a wide sandy yard with soft dunes.
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 30, 0))
g = bpy.context.object
g.data.materials.append(sand)
sub = g.modifiers.new('sub', 'SUBSURF')
sub.subdivision_type = 'SIMPLE'
sub.levels = 6
tex = bpy.data.textures.new('dunes', 'CLOUDS')
tex.noise_scale = 9
disp = g.modifiers.new('disp', 'DISPLACE')
disp.texture = tex
disp.strength = 0.6

# Crate stacks (our own boxes, no logos), a container, concrete blocks, a fence, a water tower.
crates = [crate_g, crate_r, crate_b]
for i in range(9):
    x = random.uniform(-9, 9)
    y = random.uniform(5, 22)
    s = random.uniform(1.0, 1.6)
    stack = random.randint(1, 3)
    rot = random.uniform(-0.4, 0.4)
    for k in range(stack):
        box((x + random.uniform(-0.1, 0.1), y, s / 2 + k * s), (s * 1.4, s, s), random.choice(crates), rot + random.uniform(-0.1, 0.1))
box((-6, 26, 1.4), (12, 2.6, 2.8), container, 0.25)
box((7, 30, 1.4), (12, 2.6, 2.8), container, -0.35)
for i in range(14):
    box((-20 + i * 3.1, 40, 0.5), (2.6, 1.0, 1.0), concrete, 0)
for i in range(30):
    cyl((-30 + i * 2.2, 46, 1.5), 0.06, 3, steel, 8)
cyl((14, 44, 6), 0.25, 12, steel, 8)
cyl((14, 44, 12.5), 2.2, 2.5, container, 24)
for x, y in ((-4, 15), (5, 18), (-12, 32)):
    cyl((x, y, 3), 0.08, 6, steel, 8)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.3, location=(x, y, 6.1))
    bpy.context.object.data.materials.append(lamp)

# Sky: a warm, hazy sunset; fog in the air.
world = bpy.data.worlds.new('sky')
scene.world = world
world.use_nodes = True
nt = world.node_tree
bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
# A warm sunset gradient: hot near the horizon, dusky blue up high (no sky model, no volume — cheap and bright).
coord = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
ramp = nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(coord.outputs['Generated'], sep.inputs[0])
nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
els = ramp.color_ramp.elements
els[0].position = 0.5
els[0].color = (1.0, 0.45, 0.16, 1)
els[1].position = 0.75
els[1].color = (0.08, 0.1, 0.18, 1)
mid = els.new(0.56)
mid.color = (0.85, 0.32, 0.14, 1)
nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 1.6

bpy.ops.object.light_add(type='SUN', location=(0, 0, 10))
sun = bpy.context.object
sun.data.energy = 4
sun.data.color = (1, 0.62, 0.35)
sun.rotation_euler = (math.radians(72), 0, math.radians(150))

# Camera: low, looking down the yard, focused near so the far yard blurs.
bpy.ops.object.camera_add(location=(0, -6, 2.2))
cam = bpy.context.object
cam.rotation_euler = (math.radians(86), 0, 0)
cam.data.lens = 28
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = 3
cam.data.dof.aperture_fstop = 1.4
scene.camera = cam

scene.render.filepath = out
bpy.ops.render.render(write_still=True)
print('wrote', out)
