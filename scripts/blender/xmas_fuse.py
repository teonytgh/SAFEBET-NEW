"""
BrainrotCrash — our own Christmas FUSE machine and the quest chests (2026-11-17, the owner: «fuse ремейк через блендер,
новогодний, смотрит прямо, не живой»; «квесты — свой дизайн с сундуками»). Our design: a red-and-green voxel machine
with candy-cane chimneys, a wreath on the front, a glowing intake hatch, a gauge window and a lever — seen straight from
the front. Two chests (sky-blue for the daily quests, gold for the weekly ones) with our BC coin on the lid.

    blender -b -P scripts/blender/xmas_fuse.py -- <out_dir>

Writes <out_dir>/machine.png (1200×900) and chest-blue.png / chest-gold.png (640×640), transparent.
"""
import math
import sys

import bpy

MATS = {}
OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "/tmp/xmas"


def reset():
    MATS.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = 48
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (0.55, 0.62, 0.75, 1)
    bg.inputs[1].default_value = 0.25
    sc.world = world
    return sc



def mat(name, rgb, rough=0.55, emit=0.0, metal=0.0):
    key = (name, rgb, rough, emit, metal)
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        for k in ("Emission Color", "Emission"):
            if k in b.inputs:
                b.inputs[k].default_value = (*rgb, 1)
                break
        b.inputs["Emission Strength"].default_value = emit
    MATS[key] = m
    return m


def box(x, y, z, sx, sy, sz, m, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(location=(x, y, z))
    o = bpy.context.object
    o.scale = (sx / 2, sy / 2, sz / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = o.modifiers.new("b", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    o.data.materials.append(m)
    return o


def cyl(x, y, z, r, h, m, rot=(0, 0, 0), verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=(x, y, z), rotation=rot)
    o = bpy.context.object
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def torus(x, y, z, R, r, m, rot=(math.pi / 2, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=(x, y, z), rotation=rot, major_radius=R, minor_radius=r, major_segments=48, minor_segments=16)
    o = bpy.context.object
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def lights(sc, target=(0, 0, 1.2)):
    def area(loc, energy, size, color=(1, 1, 1)):
        bpy.ops.object.light_add(type="AREA", location=loc)
        l = bpy.context.object
        l.data.energy = energy
        l.data.size = size
        l.data.color = color
        d = [target[i] - loc[i] for i in range(3)]
        l.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
    area((-4, -6, 6), 520, 5)
    area((5, -5, 3), 220, 4, (0.8, 0.9, 1))
    area((0, 6, 5), 420, 5, (0.7, 0.85, 1))


def camera(sc, loc, target, ortho=None, lens=50):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.object
    d = [target[i] - loc[i] for i in range(3)]
    c.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
    if ortho:
        c.data.type = "ORTHO"
        c.data.ortho_scale = ortho
    else:
        c.data.lens = lens
    sc.camera = c


def render(sc, path, w, h):
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


# ---------- The machine ----------
def machine():
    sc = reset()
    red = mat("red", (0.72, 0.06, 0.07), 0.45)
    red2 = mat("red2", (0.55, 0.03, 0.05), 0.5)
    green = mat("green", (0.05, 0.42, 0.16), 0.5)
    green2 = mat("green2", (0.03, 0.3, 0.11), 0.55)
    wood = mat("wood", (0.42, 0.24, 0.12), 0.7)
    wood2 = mat("wood2", (0.32, 0.17, 0.08), 0.75)
    white = mat("white", (0.93, 0.93, 0.95), 0.4)
    stone = mat("stone", (0.55, 0.57, 0.62), 0.8)
    gold = mat("gold", (1.0, 0.72, 0.18), 0.3, metal=0.8)
    glass = mat("glass", (0.08, 0.15, 0.25), 0.15)
    glow = mat("glow", (0.35, 0.85, 1.0), 0.2, emit=3)
    bow = mat("bow", (0.85, 0.05, 0.06), 0.4)
    snow = mat("snow", (0.97, 0.98, 1.0), 0.6)
    bulb = [mat(f"b{i}", c, 0.3, emit=1.6) for i, c in enumerate([(1, 0.25, 0.2), (1, 0.85, 0.2), (0.3, 1, 0.4), (0.3, 0.7, 1)])]

    # Plinth
    box(0, 0, 0.12, 4.6, 2.4, 0.24, stone, 0.04)
    # Main body: green top, red bottom, wooden door panel in the middle
    box(0.35, 0, 0.95, 3.0, 1.9, 1.4, red)
    box(0.35, 0, 2.15, 3.0, 1.9, 1.0, green)
    box(0.35, -0.97, 1.35, 2.1, 0.08, 1.9, wood)
    for i in range(7):
        box(0.35, -1.02, 0.55 + i * 0.27, 2.0, 0.04, 0.05, wood2, 0.01)
    # Snow on the roof
    box(0.35, 0, 2.7, 3.15, 2.05, 0.12, snow, 0.05)
    # Candy-cane chimneys
    for cx, h in ((-0.55, 1.4), (1.25, 1.65)):
        for k in range(int(h / 0.18)):
            cyl(cx, 0.2, 2.8 + k * 0.18 + 0.09, 0.2, 0.18, white if k % 2 else red, verts=24)
        cyl(cx, 0.2, 2.8 + h + 0.06, 0.24, 0.12, stone)
    # Side unit with the gauge and the lever (left)
    box(-1.75, -0.2, 0.75, 1.1, 1.3, 1.0, red2)
    box(-1.75, -0.86, 1.05, 0.8, 0.06, 0.4, glass, 0.02)
    # gauge line (glowing zig-zag)
    for i, (dx, dz) in enumerate(((-0.25, 0), (-0.1, 0.08), (0.05, -0.06), (0.2, 0.06))):
        box(-1.75 + dx, -0.9, 1.05 + dz, 0.16, 0.02, 0.03, glow, 0)
    box(-1.75, -0.86, 0.55, 0.5, 0.12, 0.25, green2)
    cyl(-1.62, -0.92, 0.75, 0.04, 0.5, stone, rot=(0.25, 0, 0))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.09, location=(-1.62, -1.0, 1.0))
    bpy.context.object.data.materials.append(red)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.08, location=(-1.92, -0.92, 0.62))
    bpy.context.object.data.materials.append(mat("btn", (0.3, 1, 0.4), 0.3, emit=3))
    # Intake hatch on top-front of the green part: a glowing slot
    box(0.35, -0.96, 2.15, 1.5, 0.06, 0.42, glass, 0.03)
    box(0.35, -0.99, 2.15, 1.3, 0.02, 0.22, glow, 0)
    # Wreath with a bow on the wooden panel
    torus(0.35, -1.08, 1.3, 0.48, 0.13, green)
    for a in range(12):
        t = a / 12 * math.tau
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=(0.35 + 0.48 * math.cos(t), -1.2, 1.3 + 0.48 * math.sin(t)))
        bpy.context.object.data.materials.append(bulb[a % 4])
    box(0.35, -1.24, 1.8, 0.2, 0.12, 0.18, bow, 0.04)
    torus(0.17, -1.22, 1.84, 0.13, 0.05, bow, rot=(math.pi / 2, 0, 0))
    torus(0.53, -1.22, 1.84, 0.13, 0.05, bow, rot=(math.pi / 2, 0, 0))
    for s_ in (-1, 1):
        o = box(0.35 + s_ * 0.1, -1.22, 1.6, 0.07, 0.05, 0.3, bow, 0.02)
        o.rotation_euler = (0, s_ * 0.35, 0)
    # A string of lights along the roof edge
    for i in range(13):
        x = -1.1 + i * 0.24
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.055, location=(x, -1.02, 2.58 - 0.05 * math.sin(i * 0.9)))
        bpy.context.object.data.materials.append(bulb[i % 4])
    # Gold trim
    box(0.35, -0.96, 1.66, 3.02, 0.04, 0.06, gold, 0.01)

    lights(sc, (0, 0, 1.4))
    camera(sc, (0.0, -13.0, 3.0), (0.0, 0.0, 2.2), lens=50)
    render(sc, f"{OUT}/machine.png", 1200, 900)


# ---------- Quest chests ----------
def chest(name, body, trim):
    sc = reset()
    b = mat("body", body, 0.5)
    t = mat("trim", trim, 0.3, metal=0.75)
    dark = mat("dark", tuple(c * 0.55 for c in body), 0.6)
    coin = mat("coin", (1.0, 0.75, 0.2), 0.25, metal=0.9)
    glow = mat("glow", (1, 0.9, 0.6), 0.2, emit=1.5)
    box(0, 0, 0.5, 2.2, 1.4, 1.0, b, 0.08)
    for z in (0.15, 0.85):
        box(0, -0.71, z, 2.24, 0.04, 0.1, t, 0.02)
    for x in (-0.8, 0.8):
        box(x, -0.71, 0.5, 0.16, 0.05, 1.0, t, 0.02)
    # open lid tilted back
    lid = box(0, 0.62, 1.35, 2.2, 0.3, 1.25, dark, 0.08)
    lid.rotation_euler = (math.radians(-28), 0, 0)
    # treasure glow and coins
    box(0, 0, 1.0, 2.0, 1.2, 0.04, glow, 0)
    for i, (x, y, z) in enumerate(((-0.5, -0.1, 1.08), (0.1, 0.15, 1.12), (0.55, -0.15, 1.06), (-0.15, -0.3, 1.14), (0.35, 0.3, 1.1))):
        cyl(x, y, z, 0.2, 0.06, coin, rot=(math.radians(20 + i * 9), math.radians(i * 13), 0), verts=32)
    # lock with our coin
    box(0, -0.74, 0.7, 0.42, 0.08, 0.5, t, 0.04)
    cyl(0, -0.8, 0.72, 0.15, 0.05, coin, rot=(math.pi / 2, 0, 0), verts=32)
    lights(sc, (0, 0, 0.8))
    camera(sc, (2.6, -5.6, 3.0), (0, 0, 0.75), lens=55)
    render(sc, f"{OUT}/chest-{name}.png", 640, 640)


machine()
chest("blue", (0.12, 0.45, 0.85), (0.85, 0.92, 1.0))
chest("gold", (0.85, 0.55, 0.12), (1.0, 0.85, 0.45))
