"""The «BrainrotCrash» title of the /start banner (public/promo/welcome.jpg), in the banner's own style.

    blender -b --factory-startup --python scripts/blender/welcome_title.py -- <out.png> [--quick]

A transparent PNG cropped to the art: «Brainrot» in glossy red and «Crash» in chrome (Lilita One,
scripts/blender/fonts, stretched 1.5× tall like the banner's own lettering), chunky bevelled 3D letters seen a
little from below. scripts/rebrand_banners.py gives them
the banner's dark-red sticker outline and depth in 2D (Blender's bevel spikes on the font's overlapping contours)
and puts them on the banner.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
POSITIONAL = [a for a in ARGS if not a.startswith('--')]
OUT = os.path.abspath(POSITIONAL[0] if POSITIONAL else 'welcome-title.png')
QUICK = '--quick' in ARGS
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'LilitaOne-Regular.ttf')
WORD, SPLIT = 'BrainrotCrash', 8  # «Brainrot» red, «Crash» chrome


def lin(c):
    def ch(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (ch(c[0]), ch(c[1]), ch(c[2]), 1.0)


def gradient(name, stops, roughness=0.2, coat=1.0, metallic=0.0, glow=0.55):
    """A lacquer whose colour runs top to bottom over the whole word (stops: (position from the bottom, rgb)).
    A little emission of the same colour keeps the designed colours whatever the light does."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Coat Weight'].default_value = coat
    bsdf.inputs['Coat Roughness'].default_value = 0.04
    coord = nt.nodes.new('ShaderNodeTexCoord')
    xyz = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    els = ramp.color_ramp.elements
    while len(els) < len(stops):
        els.new(0.5)
    for el, (pos, rgb) in zip(els, stops):
        el.position = pos
        el.color = lin(rgb)
    nt.links.new(coord.outputs['Generated'], xyz.inputs['Vector'])
    nt.links.new(xyz.outputs['Y'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
    nt.links.new(ramp.outputs['Color'], bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = glow
    return m


def word(name, extrude, bevel, mats):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = WORD
    cu.font = bpy.data.fonts.load(FONT, check_existing=True)
    cu.size = 1.0
    cu.extrude = extrude
    cu.bevel_depth = bevel
    cu.bevel_resolution = 5
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    for m in mats:
        cu.materials.append(m)
    for i in range(SPLIT, len(WORD)):
        cu.body_format[i].material_index = 1
    obj = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def softbox(name, loc, size, energy, target=(0, 0, 0)):
    light = bpy.data.objects.new(name, bpy.data.lights.new(name, 'AREA'))
    light.data.shape = 'RECTANGLE'
    light.data.size, light.data.size_y = size
    light.data.energy = energy
    light.location = loc
    light.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(light)


scene = bpy.context.scene
for o in list(scene.objects):
    bpy.data.objects.remove(o, do_unlink=True)

red = gradient('red', [(0.0, (150, 0, 6)), (0.6, (225, 0, 12)), (0.92, (255, 20, 24)), (1.0, (255, 70, 64))], coat=0.2, glow=0.35)
chrome = gradient('chrome', [(0.0, (120, 128, 150)), (0.46, (206, 214, 230)), (0.5, (150, 160, 182)), (0.75, (240, 244, 252)), (1.0, (255, 255, 255))],
                  roughness=0.15)

pivot = bpy.data.objects.new('pivot', None)
scene.collection.objects.link(pivot)
front = word('front', 0.07, 0.022, [red, chrome])
front.scale = (1, 1.5, 1)  # the banner's lettering is Lilita One stretched tall, like the line above it
front.parent = pivot
pivot.rotation_euler = (math.radians(-16), 0, 0)  # from a little below: the depth shows under the letters

world = bpy.data.worlds.new('studio')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.35, 0.33, 0.33, 1)
# Nearly black around: a grey world in the lacquer turned the red pink.
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.04
scene.world = world
# A sun lights the whole word evenly (a near lamp left the B brighter than the h); the softbox is its gloss.
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy = 2.2
sun.data.angle = math.radians(25)
sun.rotation_euler = (math.radians(-35), math.radians(-20), 0)
scene.collection.objects.link(sun)
softbox('front', (0, 1.5, 12), (14, 2.5), 140)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 7.5
cam.location = (0, 0, 10)
scene.collection.objects.link(cam)
scene.camera = cam

scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 32 if QUICK else 192
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 2400, 900
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
tmp = os.path.join(bpy.app.tempdir, 'title_full.png')
scene.render.filepath = tmp
bpy.ops.render.render(write_still=True)

# Crop to the art.
img = bpy.data.images.load(tmp)
w, h = img.size
px = np.empty(w * h * 4, dtype=np.float32)
img.pixels.foreach_get(px)
px = px.reshape(h, w, 4)
ys, xs = np.nonzero(px[:, :, 3] > 0.01)
crop = np.ascontiguousarray(px[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
out = bpy.data.images.new('title', crop.shape[1], crop.shape[0], alpha=True)
out.pixels.foreach_set(crop.ravel())
out.filepath_raw = OUT
out.file_format = 'PNG'
out.save()
print('wrote', OUT, crop.shape[1], crop.shape[0])
