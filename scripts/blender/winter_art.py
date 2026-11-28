"""
BrainrotCrash — «Новогодний сезон» art (2026-11-28, the owner: «советую пользоваться скилам и блендер»). Our own
models: the three winter cases (an ice chest under snow with icicles, a green chest with a lit tree, a red gift with a
gold bow), the Black Friday chest (black with gold trim and a glowing seam), the ❄ snowflake icon, the advent gift, and
the two winter titles (a snowman, an ice crown).

    blender -b -P scripts/blender/winter_art.py -- <out_dir> [piece]

Writes PNGs with transparency; scripts convert them to webp in public/winter/.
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


def sphere(x, y, z, r, m, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=(x, y, z))
    o = bpy.context.object
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def cone(x, y, z, r1, r2, h, m, verts=32):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=h, location=(x, y, z))
    o = bpy.context.object
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def snow_cap(w, d, z, m):
    """A soft pillow of snow over a lid."""
    o = box(0, 0, z, w * 1.04, d * 1.06, 0.22, m, 0.1)
    for i, x in enumerate((-0.8, -0.25, 0.35, 0.85)):
        sphere(x * w / 2.2, -d / 2 + 0.02, z - 0.08, 0.13 + 0.03 * (i % 2), m, 20)
    return o


def icicles(w, y, z, m):
    for i in range(7):
        x = -w / 2 + 0.2 + i * (w - 0.4) / 6
        c = cone(x, y, z - 0.16 - 0.04 * (i % 3), 0.06, 0.0, 0.28 + 0.08 * (i % 3), m, 12)
        c.rotation_euler = (math.pi, 0, 0)


def flake(cx, cy, cz, size, m, thick=0.06, rot=(math.pi / 2, 0, 0)):
    """A six-armed snowflake: one mesh of flat bars computed in its own plane, given depth by a solidify modifier."""
    verts, faces = [], []

    def bar(x0, y0, ang, length, width):
        dx, dy = math.cos(ang), math.sin(ang)
        nx, ny = -dy * width / 2, dx * width / 2
        x1, y1 = x0 + dx * length, y0 + dy * length
        i = len(verts)
        verts.extend([(x0 + nx, y0 + ny, 0), (x1 + nx, y1 + ny, 0), (x1 - nx, y1 - ny, 0), (x0 - nx, y0 - ny, 0)])
        faces.append((i, i + 1, i + 2, i + 3))

    w = thick * 1.7
    for k in range(6):
        a = k * math.pi / 3
        bar(0, 0, a, size, w)
        for t, l in ((0.5, 0.34), (0.75, 0.22)):
            bx, by = math.cos(a) * size * t, math.sin(a) * size * t
            for sgn in (1, -1):
                bar(bx, by, a + sgn * 0.85, size * l, w * 0.8)
    n = len(verts)
    hexr = w * 1.6
    verts.extend([(math.cos(k * math.pi / 3) * hexr, math.sin(k * math.pi / 3) * hexr, 0) for k in range(6)])
    faces.append(tuple(range(n, n + 6)))
    me = bpy.data.meshes.new("flake")
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new("flake", me)
    bpy.context.collection.objects.link(o)
    sol = o.modifiers.new("s", "SOLIDIFY")
    sol.thickness = thick
    sol.offset = 0
    bev = o.modifiers.new("b", "BEVEL")
    bev.width = thick * 0.3
    bev.segments = 2
    o.data.materials.append(m)
    o.rotation_euler = rot
    o.location = (cx, cy, cz)
    return o


def chest_base(body, trim, lid_mat):
    box(0, 0, 0.5, 2.2, 1.4, 1.0, body, 0.08)
    for z in (0.15, 0.85):
        box(0, -0.71, z, 2.24, 0.04, 0.1, trim, 0.02)
    for x in (-0.8, 0.8):
        box(x, -0.71, 0.5, 0.16, 0.05, 1.0, trim, 0.02)
    box(0, 0, 1.12, 2.3, 1.5, 0.26, lid_mat, 0.1)
    box(0, -0.74, 0.7, 0.42, 0.08, 0.5, trim, 0.04)


def shoot(sc, name, size=640, cam=(2.6, -5.6, 3.0), target=(0, 0, 0.75), lens=55):
    lights(sc, target)
    camera(sc, cam, target, lens=lens)
    render(sc, f"{OUT}/{name}.png", size, size)


def case_snow():
    sc = reset()
    ice = mat("ice", (0.35, 0.68, 0.95), 0.25)
    trim = mat("trim", (0.88, 0.95, 1.0), 0.2, metal=0.6)
    snow = mat("snow", (0.97, 0.98, 1.0), 0.8)
    glow = mat("glow", (0.6, 0.85, 1.0), 0.2, emit=2.5)
    chest_base(ice, trim, ice)
    snow_cap(2.3, 1.5, 1.32, snow)
    icicles(2.2, -0.76, 1.0, mat("icicle", (0.8, 0.93, 1.0), 0.05))
    flake(0, -0.83, 0.52, 0.42, glow, 0.035)
    shoot(sc, "case-snow")


def case_tree():
    sc = reset()
    green = mat("green", (0.08, 0.42, 0.22), 0.5)
    trim = mat("trim", (0.95, 0.78, 0.3), 0.3, metal=0.8)
    snow = mat("snow", (0.97, 0.98, 1.0), 0.8)
    pine = mat("pine", (0.05, 0.35, 0.18), 0.6)
    star = mat("star", (1.0, 0.72, 0.15), 0.2, emit=0.9)
    chest_base(green, trim, green)
    snow_cap(2.3, 1.5, 1.32, snow)
    for i, (r, z) in enumerate(((0.75, 1.75), (0.58, 2.2), (0.4, 2.6))):
        cone(0, 0.1, z, r, 0.04, 0.75, pine, 40)
    bulbs = [(1, 0.2, 0.2), (0.2, 0.55, 1), (1, 0.8, 0.2), (0.9, 0.3, 0.9)]
    for i in range(10):
        a = i * 2.4
        z = 1.65 + (i % 5) * 0.22
        r = 0.66 - (i % 5) * 0.11
        sphere(math.cos(a) * r, 0.1 + math.sin(a) * r, z, 0.06, mat(f"b{i%4}", bulbs[i % 4], 0.2, emit=1.5), 16)
    s = flake(0, 0.1, 3.05, 0.32, star, 0.05, rot=(math.pi / 2, 0, 0.3))
    shoot(sc, "case-tree", cam=(2.9, -6.6, 3.8), target=(0, 0, 1.45), lens=50)


def case_santa():
    sc = reset()
    red = mat("red", (0.75, 0.06, 0.08), 0.45)
    gold = mat("gold", (1.0, 0.78, 0.25), 0.25, metal=0.85)
    box(0, 0, 0.62, 1.9, 1.9, 1.24, red, 0.06)
    box(0, 0, 1.34, 2.04, 2.04, 0.3, red, 0.06)
    for rx in (0,):
        box(rx, 0, 0.75, 0.3, 2.06, 1.5, gold, 0.02)
        box(0, rx, 0.75, 2.06, 0.3, 1.5, gold, 0.02)
    for s in (1, -1):
        t = torus(0.3 * s, 0, 1.68, 0.32, 0.09, gold, rot=(math.pi / 2, 0, s * 0.5))
    sphere(0, 0, 1.55, 0.14, gold, 20)
    glow = mat("glow", (1, 0.9, 0.6), 0.2, emit=2)
    for i in range(5):
        a = i * 1.3
        sphere(math.cos(a) * 1.3, math.sin(a) * 1.3, 0.1 + i * 0.05, 0.05, glow, 12)
    shoot(sc, "case-santa", cam=(3.4, -5.4, 3.4), target=(0, 0, 0.85))


def case_black():
    sc = reset()
    black = mat("black", (0.025, 0.025, 0.03), 0.35)
    gold = mat("gold", (1.0, 0.74, 0.2), 0.22, metal=0.95)
    seam = mat("seam", (1.0, 0.72, 0.25), 0.2, emit=4)
    chest_base(black, gold, black)
    box(0, -0.755, 1.0, 2.1, 0.02, 0.04, seam, 0)
    for x in (-1.12, 1.12):
        for z in (0.06, 1.2):
            box(x, -0.72, z, 0.16, 0.08, 0.16, gold, 0.03)
    cyl(0, -0.8, 0.72, 0.16, 0.05, gold, rot=(math.pi / 2, 0, 0), verts=32)
    shoot(sc, "case-black")


def snow_icon():
    sc = reset()
    ice = mat("flake", (0.62, 0.86, 1.0), 0.12, emit=0.6)
    flake(0, 0, 0, 1.6, ice, 0.12, rot=(math.pi / 2, 0, 0))
    lights(sc, (0, 0, 0))
    camera(sc, (0, -6, 0), (0, 0, 0), ortho=3.5)
    render(sc, f"{OUT}/snow.png", 256, 256)


def gift_icon():
    sc = reset()
    blue = mat("blue", (0.18, 0.55, 0.95), 0.45)
    white = mat("white", (0.96, 0.98, 1.0), 0.35)
    box(0, 0, 0.5, 1.2, 1.2, 1.0, blue, 0.05)
    box(0, 0, 1.08, 1.32, 1.32, 0.2, blue, 0.05)
    box(0, 0, 0.62, 0.22, 1.34, 1.22, white, 0.02)
    box(0, 0, 0.62, 1.34, 0.22, 1.22, white, 0.02)
    for s in (1, -1):
        torus(0.2 * s, 0, 1.33, 0.2, 0.06, white, rot=(math.pi / 2, 0, s * 0.5))
    shoot(sc, "gift", size=384, cam=(2.2, -3.8, 2.6), target=(0, 0, 0.62), lens=50)


def snowman():
    sc = reset()
    snow = mat("snow", (0.97, 0.98, 1.0), 0.7)
    coal = mat("coal", (0.05, 0.05, 0.06), 0.5)
    carrot = mat("carrot", (1.0, 0.45, 0.1), 0.5)
    scarf = mat("scarf", (0.2, 0.55, 1.0), 0.6)
    sphere(0, 0, 0.6, 0.62, snow)
    sphere(0, 0, 1.4, 0.45, snow)
    sphere(0, 0, 2.0, 0.33, snow)
    torus(0, 0, 1.72, 0.32, 0.08, scarf, rot=(0, 0, 0))
    cyl(0, 0, 2.36, 0.32, 0.05, coal)
    cyl(0, 0, 2.55, 0.22, 0.36, coal)
    c = cone(0, -0.42, 2.0, 0.07, 0.0, 0.34, carrot, 16)
    c.rotation_euler = (math.pi / 2, 0, 0)
    for x in (-0.12, 0.12):
        sphere(x, -0.29, 2.1, 0.04, coal, 12)
    for z in (1.5, 1.3, 0.8):
        sphere(0, -0.44 if z > 1 else -0.6, z, 0.05, coal, 12)
    shoot(sc, "title-snowman", size=256, cam=(1.6, -5.4, 2.0), target=(0, 0, 1.35), lens=55)


def crown():
    sc = reset()
    ice = mat("ice", (0.75, 0.92, 1.0), 0.08, metal=0.3)
    gem = mat("gem", (0.3, 0.7, 1.0), 0.05, emit=1.2)
    cyl(0, 0, 0.25, 0.9, 0.5, ice, verts=48)
    for k in range(8):
        a = k * math.pi / 4
        c = cone(math.cos(a) * 0.82, math.sin(a) * 0.82, 0.85, 0.16, 0.0, 0.7, ice, 6)
        sphere(math.cos(a) * 0.82, math.sin(a) * 0.82, 1.22, 0.07, gem, 12)
    sphere(0, -0.92, 0.25, 0.14, gem, 16)
    shoot(sc, "title-king", size=256, cam=(1.2, -4.4, 2.6), target=(0, 0, 0.55), lens=50)


which = sys.argv[sys.argv.index("--") + 2] if "--" in sys.argv and len(sys.argv) > sys.argv.index("--") + 2 else "all"
for name, fn in (("snow-case", case_snow), ("tree", case_tree), ("santa", case_santa), ("black", case_black), ("snow", snow_icon), ("gift", gift_icon), ("snowman", snowman), ("crown", crown)):
    if which in ("all", name):
        fn()
