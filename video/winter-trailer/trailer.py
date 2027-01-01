"""BrainrotCrash V2 — the winter update trailer (2026-12-01, the owner: «полноценный кинематографический 3D-трейлер…
старая версия превращается в зимнюю»). Builds the whole film in Blender 5.2 (EEVEE) and saves trailer.blend:
voxel characters, cases, logo and coins made from our own pictures (public/), a ground / sky / props that blend from the
old ember look to the winter look through one shared node group (`Winter`: a wave radius + a frost amount), snow
particles, an ice core, a shockwave, six feature vignettes and the finale with titles. See STORYBOARD.md.

Run:  blender -b -P video/winter-trailer/trailer.py            → builds + saves video/winter-trailer/trailer.blend
Render: blender -b video/winter-trailer/trailer.blend -a        (frames to video/winter-trailer/out/frames/)
"""
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PUB = os.path.join(ROOT, 'public')
OUT = os.path.join(ROOT, 'video', 'winter-trailer')
FONT = os.path.join(ROOT, 'video', 'winter-trailer', 'Unbounded-Black-Cyr.ttf')  # Unbounded 900, latin + cyrillic (OFL)
FPS = 30
END = 1500
random.seed(7)

# ---------------------------------------------------------------- timeline
S1, S2, S3, S4, S5, S6 = 1, 211, 391, 571, 841, 1291
PULSE = 560
VIG = 75  # frames per vignette in scene 5

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = FPS
scene.frame_start, scene.frame_end = 1, END
scene.render.engine = 'BLENDER_EEVEE'
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.resolution_percentage = 100
scene.render.use_motion_blur = True
scene.render.motion_blur_shutter = 0.45
try:
    scene.eevee.taa_render_samples = 8
except AttributeError:
    pass
for attr, val in (('use_shadows', True), ('use_raytracing', False), ('volumetric_tile_size', '16'), ('volumetric_samples', 16)):
    try:
        setattr(scene.eevee, attr, val)
    except Exception:
        pass
scene.view_settings.view_transform = 'AgX'
try:
    scene.view_settings.look = 'AgX - Medium High Contrast'
except TypeError:
    pass
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = os.path.join(OUT, 'out', 'frames', 'f_')


# ---------------------------------------------------------------- helpers
def link(obj, mat=None, col=None):
    (col or scene.collection).objects.link(obj)
    if mat is not None and obj.data is not None and hasattr(obj.data, 'materials'):
        obj.data.materials.append(mat)
    return obj


def kf(target, path, frames_values, index=-1, interp='BEZIER'):
    for f, v in frames_values:
        if index >= 0:
            getattr(target, path)[index] = v
        else:
            setattr(target, path, v)
        target.keyframe_insert(path, index=index, frame=f)
    ad = getattr(target, 'animation_data', None) or getattr(getattr(target, 'id_data', None), 'animation_data', None)
    _interp(ad, interp)


def _interp(ad, interp):
    if not ad or not ad.action:
        return
    for fc in _fcurves(ad.action):
        for k in fc.keyframe_points:
            k.interpolation = interp


def _fcurves(action):
    # Blender 5 «layered actions»: curves live in channelbags.
    if hasattr(action, 'fcurves') and len(getattr(action, 'fcurves', [])):
        return list(action.fcurves)
    out = []
    for layer in getattr(action, 'layers', []):
        for strip in layer.strips:
            for bag in getattr(strip, 'channelbags', []):
                out += list(bag.fcurves)
    return out


def sock_kf(sock, frames_values, interp='BEZIER'):
    for f, v in frames_values:
        sock.default_value = v
        sock.keyframe_insert('default_value', frame=f)


def node(nt, kind, loc=(0, 0), **props):
    n = nt.nodes.new(kind)
    n.location = loc
    for k, v in props.items():
        setattr(n, k, v)
    return n


ALIAS = {'Fac': ['Factor', 'Fac'], 'Factor': ['Factor', 'Fac'], 'Color': ['Color', 'Colour'], 'Value': ['Value', 'Float'], 'Result': ['Result', 'Value']}


def inp(n, name, kind=None):
    for nm in ALIAS.get(name, [name]):
        r = _find(n.inputs, nm, kind)
        if r is not None:
            return r
    raise KeyError(f'{n.bl_idname} input {name}: ' + ', '.join(s.name for s in n.inputs))


def out(n, name, kind=None):
    for nm in ALIAS.get(name, [name]):
        r = _find(n.outputs, nm, kind)
        if r is not None:
            return r
    raise KeyError(f'{n.bl_idname} output {name}: ' + ', '.join(s.name for s in n.outputs))


def _find(socks, name, kind):
    for s in socks:
        if s.name == name and getattr(s, 'enabled', True) and (kind is None or s.type == kind):
            return s
    return None


def _old_inp(n, name, kind=None):
    for s in n.inputs:
        if s.name == name and getattr(s, 'enabled', True) and (kind is None or s.type == kind):
            return s
    raise KeyError(name)


def _old_out(n, name, kind=None):
    for s in n.outputs:
        if s.name == name and getattr(s, 'enabled', True) and (kind is None or s.type == kind):
            return s
    raise KeyError(name)


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


# ---------------------------------------------------------------- the Winter group (shared by every material)
WG = bpy.data.node_groups.new('Winter', 'ShaderNodeTree')
WG.interface.new_socket('Fac', in_out='OUTPUT', socket_type='NodeSocketFloat')
WG.interface.new_socket('Snow', in_out='OUTPUT', socket_type='NodeSocketFloat')
gi_out = node(WG, 'NodeGroupOutput', (900, 0))
geo = node(WG, 'ShaderNodeNewGeometry', (-800, 0))
sep = node(WG, 'ShaderNodeSeparateXYZ', (-600, 0))
WG.links.new(out(geo, 'Position'), sep.inputs[0])
dist = node(WG, 'ShaderNodeVectorMath', (-600, -200), operation='LENGTH')
mul_xy = node(WG, 'ShaderNodeVectorMath', (-700, -200), operation='MULTIPLY')
mul_xy.inputs[1].default_value = (1, 1, 0)
WG.links.new(out(geo, 'Position'), mul_xy.inputs[0])
WG.links.new(mul_xy.outputs[0], dist.inputs[0])
WAVE = node(WG, 'ShaderNodeValue', (-600, -400), label='wave')
FROST = node(WG, 'ShaderNodeValue', (-600, -550), label='frost')
WAVE.outputs[0].default_value = -10
FROST.outputs[0].default_value = 0
# wave mask = smoothstep(wave, wave-4, dist)
mr = node(WG, 'ShaderNodeMapRange', (-300, -250), interpolation_type='SMOOTHSTEP')
WG.links.new(out(dist, 'Value'), inp(mr, 'Value'))
sub = node(WG, 'ShaderNodeMath', (-450, -420), operation='SUBTRACT')
WG.links.new(WAVE.outputs[0], sub.inputs[0]); sub.inputs[1].default_value = 5
WG.links.new(WAVE.outputs[0], inp(mr, 'From Min'))
WG.links.new(sub.outputs[0], inp(mr, 'From Max'))
# frost = noise > 1 - frost
nz = node(WG, 'ShaderNodeTexNoise', (-450, 150))
inp(nz, 'Scale').default_value = 0.9
inp(nz, 'Detail').default_value = 6
WG.links.new(out(geo, 'Position'), inp(nz, 'Vector'))
one_m = node(WG, 'ShaderNodeMath', (-300, -550), operation='SUBTRACT')
one_m.inputs[0].default_value = 1.0
WG.links.new(FROST.outputs[0], one_m.inputs[1])
fr = node(WG, 'ShaderNodeMapRange', (-150, 100))
WG.links.new(out(nz, 'Fac'), inp(fr, 'Value'))
WG.links.new(one_m.outputs[0], inp(fr, 'From Min'))
add = node(WG, 'ShaderNodeMath', (-300, -650), operation='ADD')
WG.links.new(one_m.outputs[0], add.inputs[0]); add.inputs[1].default_value = 0.12
WG.links.new(add.outputs[0], inp(fr, 'From Max'))
mx = node(WG, 'ShaderNodeMath', (100, 0), operation='MAXIMUM', use_clamp=True)
WG.links.new(out(mr, 'Result'), mx.inputs[0])
WG.links.new(out(fr, 'Result'), mx.inputs[1])
WG.links.new(mx.outputs[0], gi_out.inputs['Fac'])
# Snow on top-facing surfaces: fac * normal.z
nsep = node(WG, 'ShaderNodeSeparateXYZ', (-300, 300))
WG.links.new(out(geo, 'Normal'), nsep.inputs[0])
up = node(WG, 'ShaderNodeMapRange', (100, 250))
WG.links.new(nsep.outputs[2], inp(up, 'Value'))
inp(up, 'From Min').default_value = 0.35
inp(up, 'From Max').default_value = 0.8
smul = node(WG, 'ShaderNodeMath', (300, 200), operation='MULTIPLY', use_clamp=True)
WG.links.new(out(up, 'Result'), smul.inputs[0])
WG.links.new(mx.outputs[0], smul.inputs[1])
WG.links.new(smul.outputs[0], gi_out.inputs['Snow'])


def winter_group(nt, loc=(-600, 300)):
    g = node(nt, 'ShaderNodeGroup', loc)
    g.node_tree = WG
    return g


# ---------------------------------------------------------------- materials
def mat_dual(name, old, new, old_emit=None, new_emit=None, snow=True, rough=(0.35, 0.5), metal=(0.0, 0.0)):
    """Old look ↔ winter look, mixed by the Winter group; top faces collect snow."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = node(nt, 'ShaderNodeOutputMaterial', (900, 0))
    g = winter_group(nt)
    a = node(nt, 'ShaderNodeBsdfPrincipled', (0, 300))
    b = node(nt, 'ShaderNodeBsdfPrincipled', (0, -300))
    for p, col, r, me, em in ((a, old, rough[0], metal[0], old_emit), (b, new, rough[1], metal[1], new_emit)):
        inp(p, 'Base Color').default_value = col
        inp(p, 'Roughness').default_value = r
        inp(p, 'Metallic').default_value = me
        if em:
            inp(p, 'Emission Color').default_value = em[0]
            inp(p, 'Emission Strength').default_value = em[1]
    mix = node(nt, 'ShaderNodeMixShader', (400, 0))
    nt.links.new(out(g, 'Fac'), mix.inputs[0])
    nt.links.new(a.outputs[0], mix.inputs[1])
    nt.links.new(b.outputs[0], mix.inputs[2])
    last = mix
    if snow:
        sn = node(nt, 'ShaderNodeBsdfPrincipled', (0, -700))
        inp(sn, 'Base Color').default_value = (0.86, 0.92, 1.0, 1)
        inp(sn, 'Roughness').default_value = 0.55
        try:
            inp(sn, 'Subsurface Weight').default_value = 0.2
        except KeyError:
            pass
        m2 = node(nt, 'ShaderNodeMixShader', (650, 0))
        nt.links.new(out(g, 'Snow'), m2.inputs[0])
        nt.links.new(mix.outputs[0], m2.inputs[1])
        nt.links.new(sn.outputs[0], m2.inputs[2])
        last = m2
    nt.links.new(last.outputs[0], o.inputs[0])
    return m


def mat_voxel(name='voxel'):
    """Vertex colours (the picture's own colours); frost turns them icy, top faces take snow."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = node(nt, 'ShaderNodeOutputMaterial', (900, 0))
    g = winter_group(nt)
    ca = node(nt, 'ShaderNodeVertexColor', (-500, 0), layer_name='Col')
    ice = node(nt, 'ShaderNodeMix', (-150, 0), data_type='RGBA', blend_type='MIX')
    nt.links.new(out(g, 'Snow'), inp(ice, 'Factor', 'VALUE'))
    nt.links.new(out(ca, 'Color'), inp(ice, 'A', 'RGBA'))
    inp(ice, 'B', 'RGBA').default_value = (0.82, 0.9, 1.0, 1)
    p = node(nt, 'ShaderNodeBsdfPrincipled', (200, 0))
    nt.links.new(out(ice, 'Result', 'RGBA'), inp(p, 'Base Color'))
    inp(p, 'Roughness').default_value = 0.45
    try:
        inp(p, 'Coat Weight').default_value = 0.25
    except KeyError:
        pass
    nt.links.new(p.outputs[0], o.inputs[0])
    return m


def mat_emit(name, col, strength, alpha_key=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = node(nt, 'ShaderNodeOutputMaterial', (600, 0))
    e = node(nt, 'ShaderNodeEmission', (0, 0))
    inp(e, 'Color').default_value = col
    inp(e, 'Strength').default_value = strength
    if alpha_key is None:
        nt.links.new(e.outputs[0], o.inputs[0])
    else:
        t = node(nt, 'ShaderNodeBsdfTransparent', (0, -200))
        mx = node(nt, 'ShaderNodeMixShader', (300, 0))
        mx.inputs[0].default_value = 0
        sock_kf(mx.inputs[0], alpha_key)
        nt.links.new(t.outputs[0], mx.inputs[1])
        nt.links.new(e.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], o.inputs[0])
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            m.blend_method = 'BLEND'
    return m, e


def mat_ice(name='ice', glow=2.0, col=(0.45, 0.8, 1.0, 1)):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = node(nt, 'ShaderNodeOutputMaterial', (600, 0))
    p = node(nt, 'ShaderNodeBsdfPrincipled', (0, 0))
    inp(p, 'Base Color').default_value = col
    inp(p, 'Roughness').default_value = 0.08
    try:
        inp(p, 'Transmission Weight').default_value = 0.6
    except KeyError:
        pass
    inp(p, 'IOR').default_value = 1.31
    inp(p, 'Emission Color').default_value = col
    inp(p, 'Emission Strength').default_value = glow
    nt.links.new(p.outputs[0], o.inputs[0])
    return m, p


VOX = mat_voxel()


# ---------------------------------------------------------------- voxel models from our pictures
def load_pixels(path):
    img = bpy.data.images.load(path, check_existing=True)
    w, h = img.size
    return np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1]


def voxelize(path, name, height, grid=44, depth=7, mat=None):
    """A picture as cubes (one column per opaque cell, thicker away from the outline); origin at the feet. Every cube
    is its own mesh island, so the Scatter modifier can blow it apart / put it together."""
    px = load_pixels(path)
    a = px[:, :, 3]
    ys, xs = np.where(a > 0.35)
    px = px[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    H, W = px.shape[:2]
    cell = max(H, W) / grid
    gh, gw = max(1, int(math.ceil(H / cell))), max(1, int(math.ceil(W / cell)))
    color = np.zeros((gh, gw, 3), dtype=np.float32)
    solid = np.zeros((gh, gw), dtype=bool)
    for r in range(gh):
        for c in range(gw):
            blk = px[int(r * cell):max(int(r * cell) + 1, int((r + 1) * cell)), int(c * cell):max(int(c * cell) + 1, int((c + 1) * cell))]
            al = blk[:, :, 3]
            if al.mean() > 0.45:
                solid[r, c] = True
                wgt = al[..., None]
                color[r, c] = (blk[:, :, :3] * wgt).sum(axis=(0, 1)) / max(1e-6, wgt.sum())
    # thickness from the distance to the outline (cheap chamfer pass)
    dist = np.where(solid, 99, 0).astype(np.float32)
    for _ in range(2):
        for rng in (((range(gh)), range(gw)), (range(gh - 1, -1, -1), range(gw - 1, -1, -1))):
            for r in rng[0]:
                for c in rng[1]:
                    if not solid[r, c]:
                        continue
                    best = dist[r, c]
                    for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        rr, cc = r + dr, c + dc
                        nb = dist[rr, cc] if 0 <= rr < gh and 0 <= cc < gw else 0
                        best = min(best, nb + 1)
                    dist[r, c] = best
    s = height / gh
    verts, faces, cols = [], [], []
    for r in range(gh):
        for c in range(gw):
            if not solid[r, c]:
                continue
            t = min(depth, 1 + 0.75 * (dist[r, c] - 1))
            x0, x1 = (c - gw / 2) * s, (c + 1 - gw / 2) * s
            z0, z1 = (gh - r - 1) * s, (gh - r) * s
            y0, y1 = -t * s / 2, t * s / 2
            b = len(verts)
            verts += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
            for f in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)):
                faces.append(tuple(b + i for i in f))
                shade = 1.0 if f[0] in (0, 4) else 0.8 if f[0] in (1, 3) else 0.9
                cols.append(tuple(float(min(1, v * shade)) for v in color[r, c]))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    attr = mesh.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    for poly, col in zip(mesh.polygons, cols):
        for li in poly.loop_indices:
            attr.data[li].color_srgb = (*col, 1.0)
    return link(bpy.data.objects.new(name, mesh), mat or VOX)


# ---------------------------------------------------------------- Scatter (geometry nodes): cubes fly apart / together
SC = bpy.data.node_groups.new('Scatter', 'GeometryNodeTree')
SC.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
s_fac = SC.interface.new_socket('Factor', in_out='INPUT', socket_type='NodeSocketFloat')
s_spread = SC.interface.new_socket('Spread', in_out='INPUT', socket_type='NodeSocketFloat')
s_spread.default_value = 6.0
s_seed = SC.interface.new_socket('Seed', in_out='INPUT', socket_type='NodeSocketInt')
SC.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
gin = node(SC, 'NodeGroupInput', (-900, 0))
gout = node(SC, 'NodeGroupOutput', (600, 0))
isl = node(SC, 'GeometryNodeInputMeshIsland', (-700, -200))
rv = node(SC, 'FunctionNodeRandomValue', (-450, -200), data_type='FLOAT_VECTOR')
inp(rv, 'Min', 'VECTOR').default_value = (-1, -1, -0.3)
inp(rv, 'Max', 'VECTOR').default_value = (1, 1, 1.4)
SC.links.new(out(isl, 'Island Index'), inp(rv, 'ID'))
SC.links.new(gin.outputs['Seed'], inp(rv, 'Seed'))
# per-cube delay: islands leave at different moments → a wave of cubes, not a pop
rd = node(SC, 'FunctionNodeRandomValue', (-450, -450), data_type='FLOAT')
inp(rd, 'Min', 'VALUE').default_value = 0.0
inp(rd, 'Max', 'VALUE').default_value = 0.5
SC.links.new(out(isl, 'Island Index'), inp(rd, 'ID'))
f_sub = node(SC, 'ShaderNodeMath', (-250, -450), operation='SUBTRACT')
SC.links.new(gin.outputs['Factor'], f_sub.inputs[0])
SC.links.new(out(rd, 'Value', 'VALUE'), f_sub.inputs[1])
f_div = node(SC, 'ShaderNodeMath', (-100, -450), operation='DIVIDE', use_clamp=True)
SC.links.new(f_sub.outputs[0], f_div.inputs[0])
f_div.inputs[1].default_value = 0.5
f_pow = node(SC, 'ShaderNodeMath', (50, -450), operation='POWER')
SC.links.new(f_div.outputs[0], f_pow.inputs[0])
f_pow.inputs[1].default_value = 1.6
sp = node(SC, 'ShaderNodeMath', (200, -450), operation='MULTIPLY')
SC.links.new(f_pow.outputs[0], sp.inputs[0])
SC.links.new(gin.outputs['Spread'], sp.inputs[1])
vs = node(SC, 'ShaderNodeVectorMath', (300, -200), operation='SCALE')
SC.links.new(out(rv, 'Value', 'VECTOR'), vs.inputs[0])
SC.links.new(sp.outputs[0], inp(vs, 'Scale'))
setp = node(SC, 'GeometryNodeSetPosition', (400, 0))
SC.links.new(gin.outputs['Geometry'], inp(setp, 'Geometry'))
SC.links.new(vs.outputs[0], inp(setp, 'Offset'))
SC.links.new(out(setp, 'Geometry'), gout.inputs[0])
SC_FAC = s_fac.identifier
SC_SEED = s_seed.identifier
SC_SPREAD = s_spread.identifier


def scatter(obj, frames_values, seed=0, spread=6.0):
    mod = obj.modifiers.new('Scatter', 'NODES')
    mod.node_group = SC
    ins = mod.properties.inputs  # Blender 5: modifier inputs live here
    getattr(ins, SC_SEED).value = seed
    getattr(ins, SC_SPREAD).value = spread
    fac = getattr(ins, SC_FAC)
    for f, v in frames_values:
        fac.value = v
        fac.keyframe_insert('value', frame=f)
    return mod


def hide_between(obj, show_from, show_to):
    """Visible only in [show_from, show_to]."""
    for f, v in ((1, True), (show_from, False), (show_to + 1, True)):
        if f < 1:
            continue
        obj.hide_render = v
        obj.keyframe_insert('hide_render', frame=f)
        obj.hide_viewport = v
        obj.keyframe_insert('hide_viewport', frame=f)
    if show_from <= 1:
        obj.hide_render = False
        obj.keyframe_insert('hide_render', frame=1)
        obj.hide_viewport = False
        obj.keyframe_insert('hide_viewport', frame=1)
    _interp(obj.animation_data, 'CONSTANT')


def bob(obj, amp=0.08, period=60, phase=0.0):
    """A gentle idle float: a sine via an F-curve modifier on Z location."""
    obj.keyframe_insert('location', index=2, frame=1)
    for fc in _fcurves(obj.animation_data.action):
        if fc.data_path == 'location' and fc.array_index == 2:
            m = fc.modifiers.new('FNGENERATOR')
            m.function_type = 'SIN'
            m.amplitude = amp
            m.phase_multiplier = 2 * math.pi / period
            m.phase_offset = phase
            m.use_additive = True


def text3d(body, size, loc, mat, extrude=0.08, rot=(math.radians(90), 0, 0), align='CENTER', name=None):
    cu = bpy.data.curves.new(name or ('t_' + body[:10]), 'FONT')
    cu.body = body
    cu.font = FONT_DATA
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = extrude * 0.25
    cu.align_x = align
    cu.align_y = 'CENTER'
    ob = link(bpy.data.objects.new(cu.name, cu), mat)
    ob.location = loc
    ob.rotation_euler = rot
    return ob


def text_mesh(body, size, loc, mat, extrude=0.08, name=None):
    """3D text converted to a mesh — each letter is an island, so it can scatter."""
    ob = text3d(body, size, (0, 0, 0), mat, extrude, name=name)
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.ops.object.convert(target='MESH')
    ob = bpy.context.view_layer.objects.active
    ob.location = loc
    return ob


FONT_DATA = bpy.data.fonts.load(FONT)


def light(name, kind, loc, energy, color=(1, 1, 1), size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = color[:3]
    if kind == 'AREA':
        ld.size = size
    elif kind in ('POINT', 'SPOT'):
        ld.shadow_soft_size = size
    ob = link(bpy.data.objects.new(name, ld))
    ob.location = loc
    ob.rotation_euler = rot
    return ob


def aim(ob, target):
    c = ob.constraints.new('TRACK_TO')
    c.target = target
    c.track_axis = 'TRACK_NEGATIVE_Z'
    c.up_axis = 'UP_Y'


def empty(name, loc):
    e = link(bpy.data.objects.new(name, None))
    e.location = loc
    return e


# ================================================================ WORLD (sky: ember night → winter night with aurora)
world = bpy.data.worlds.new('Sky')
scene.world = world
world.use_nodes = True
wn = world.node_tree
wn.nodes.clear()
wo = node(wn, 'ShaderNodeOutputWorld', (1200, 0))
tc = node(wn, 'ShaderNodeTexCoord', (-1000, 0))
wsep = node(wn, 'ShaderNodeSeparateXYZ', (-800, 0))
wn.links.new(out(tc, 'Generated'), wsep.inputs[0])
grad = node(wn, 'ShaderNodeMapRange', (-600, 0))
wn.links.new(wsep.outputs[2], inp(grad, 'Value'))
inp(grad, 'From Min').default_value = 0.45
inp(grad, 'From Max').default_value = 0.9
old_sky = node(wn, 'ShaderNodeMix', (-300, 200), data_type='RGBA')
wn.links.new(out(grad, 'Result'), inp(old_sky, 'Factor', 'VALUE'))
inp(old_sky, 'A', 'RGBA').default_value = srgb('#2a0606')
inp(old_sky, 'B', 'RGBA').default_value = srgb('#040104')
new_sky = node(wn, 'ShaderNodeMix', (-300, -100), data_type='RGBA')
wn.links.new(out(grad, 'Result'), inp(new_sky, 'Factor', 'VALUE'))
inp(new_sky, 'A', 'RGBA').default_value = srgb('#1b3260')
inp(new_sky, 'B', 'RGBA').default_value = srgb('#040814')
# aurora: stretched noise, green→teal, only above the horizon
anz = node(wn, 'ShaderNodeTexNoise', (-700, -400))
inp(anz, 'Scale').default_value = 2.2
inp(anz, 'Detail').default_value = 4
amap = node(wn, 'ShaderNodeMapping', (-900, -400))
inp(amap, 'Scale').default_value = (0.6, 4.0, 1.0)
wn.links.new(out(tc, 'Generated'), amap.inputs[0])
wn.links.new(amap.outputs[0], inp(anz, 'Vector'))
aramp = node(wn, 'ShaderNodeValToRGB', (-450, -400))
aramp.color_ramp.elements[0].position = 0.55
aramp.color_ramp.elements[0].color = (0, 0, 0, 1)
aramp.color_ramp.elements[1].position = 0.75
aramp.color_ramp.elements[1].color = srgb('#2bffb0')
el = aramp.color_ramp.elements.new(0.95)
el.color = srgb('#38bdf8')
wn.links.new(out(anz, 'Fac'), aramp.inputs[0])
ahz = node(wn, 'ShaderNodeMapRange', (-450, -650))
wn.links.new(wsep.outputs[2], inp(ahz, 'Value'))
inp(ahz, 'From Min').default_value = 0.52
inp(ahz, 'From Max').default_value = 0.75
amul = node(wn, 'ShaderNodeMix', (-150, -450), data_type='RGBA', blend_type='MULTIPLY')
inp(amul, 'Factor', 'VALUE').default_value = 1.0
wn.links.new(aramp.outputs[0], inp(amul, 'A', 'RGBA'))
wn.links.new(out(ahz, 'Result'), inp(amul, 'B', 'RGBA'))
AUR = node(wn, 'ShaderNodeValue', (-150, -700), label='aurora')
AUR.outputs[0].default_value = 0.0
aur_s = node(wn, 'ShaderNodeVectorMath', (50, -500), operation='SCALE')
wn.links.new(out(amul, 'Result', 'RGBA'), aur_s.inputs[0])
wn.links.new(AUR.outputs[0], inp(aur_s, 'Scale'))
SKYMIX = node(wn, 'ShaderNodeMix', (100, 100), data_type='RGBA')
wn.links.new(out(old_sky, 'Result', 'RGBA'), inp(SKYMIX, 'A', 'RGBA'))
wn.links.new(out(new_sky, 'Result', 'RGBA'), inp(SKYMIX, 'B', 'RGBA'))
skyadd = node(wn, 'ShaderNodeVectorMath', (350, 0), operation='ADD')
wn.links.new(out(SKYMIX, 'Result', 'RGBA'), skyadd.inputs[0])
wn.links.new(aur_s.outputs[0], skyadd.inputs[1])
bg = node(wn, 'ShaderNodeBackground', (600, 0))
wn.links.new(skyadd.outputs[0], inp(bg, 'Color'))
inp(bg, 'Strength').default_value = 1.0
wn.links.new(bg.outputs[0], wo.inputs['Surface'])
# thin volumetric haze — the light shafts of the reference
vol = node(wn, 'ShaderNodeVolumePrincipled', (600, -300))
inp(vol, 'Density').default_value = 0.004
inp(vol, 'Color').default_value = (0.9, 0.9, 1.0, 1)
wn.links.new(vol.outputs[0], wo.inputs['Volume'])

# ================================================================ ANIMATION OF THE WORLD STATE
# frost creeps in during scene 2–3, the wave sweeps the world in scene 4, the sky turns, the aurora lights up
sock_kf(FROST.outputs[0], [(1, 0.0), (S2 + 20, 0.0), (S3 + 150, 0.32), (S4 + 180, 0.4), (S5 - 2, 1.3)])
sock_kf(WAVE.outputs[0], [(1, -10.0), (S4 + 4, -2.0), (S4 + 200, 70.0), (S4 + 260, 160.0), (END, 400.0)])
sock_kf(inp(SKYMIX, 'Factor', 'VALUE'), [(1, 0.0), (S2 + 40, 0.15), (S4 + 20, 0.25), (S4 + 160, 1.0)])
sock_kf(AUR.outputs[0], [(1, 0.0), (S4 + 100, 0.0), (S4 + 230, 2.2), (END, 2.6)])
sock_kf(inp(vol, 'Density'), [(1, 0.004), (S3, 0.008), (PULSE, 0.016), (S4 + 120, 0.005), (S6, 0.009)])

# ================================================================ PLAZA (origin): ground, pedestals, characters, cases
G_OLD, G_NEW = srgb('#1c0706'), srgb('#b7c9e6')
ground_m = mat_dual('ground', G_OLD, G_NEW, rough=(0.22, 0.6), metal=(0.35, 0.0))
# glowing ember grid on the old ground (brick texture lines), gone under the snow
gnt = ground_m.node_tree
brick = node(gnt, 'ShaderNodeTexBrick', (-600, 700))
inp(brick, 'Scale').default_value = 0.22
gtc = node(gnt, 'ShaderNodeTexCoord', (-800, 700))
gnt.links.new(out(gtc, 'Object'), inp(brick, 'Vector'))
inp(brick, 'Mortar Size').default_value = 0.006
inp(brick, 'Color1').default_value = (0, 0, 0, 1)
inp(brick, 'Color2').default_value = (0, 0, 0, 1)
inp(brick, 'Mortar').default_value = (1, 0.18, 0.05, 1)
pa = [n for n in gnt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
gnt.links.new(out(brick, 'Color'), inp(pa, 'Emission Color'))
inp(pa, 'Emission Strength').default_value = 1.4
plane = bpy.data.meshes.new('ground')
bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=60, y_segments=60, size=120)
bm.to_mesh(plane)
bm.free()
ground = link(bpy.data.objects.new('Ground', plane), ground_m)

PED_M = mat_dual('pedestal', srgb('#120404'), srgb('#cfe4ff'), old_emit=(srgb('#ff3b1f'), 0.0), rough=(0.3, 0.25))
RING_OLD, RING_NEW = srgb('#ff2a14'), srgb('#7fd8ff')
ring_m = mat_dual('ring-glow', RING_OLD, RING_NEW, old_emit=(RING_OLD, 6.0), new_emit=(RING_NEW, 6.0), snow=False)


def pedestal(loc, r=1.4):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=0.6, location=(loc[0], loc[1], 0.3))
    p = bpy.context.object
    p.data.materials.append(PED_M)
    bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 1.02, minor_radius=0.05, location=(loc[0], loc[1], 0.62))
    t = bpy.context.object
    t.data.materials.append(ring_m)
    return p


B = os.path.join(PUB, 'brainrots')
CAST = [  # (picture, height, place)
    ('sammyni-fatini', 3.0, (0.0, -6.0)),
    ('dragon-cannelloni', 3.2, (-7.0, -2.0)),
    ('strawberry-elephant', 3.4, (7.0, -2.0)),
    ('meowl', 2.6, (-11.0, 4.0)),
    ('john-pork', 3.0, (11.0, 4.0)),
    ('skibidi-toilet', 3.0, (-4.5, 8.0)),
    ('garama-and-madundung', 3.0, (4.5, 8.0)),
    ('ketupat-bros', 3.0, (0.0, 12.0)),
]
chars = {}
for pic, h, (x, y) in CAST:
    pedestal((x, y))
    ob = voxelize(os.path.join(B, pic + '.webp'), pic, h, grid=40)
    ob.location = (x, y, 0.6)
    ob.rotation_euler = (0, 0, -x * 0.025)
    chars[pic] = ob

# Old cases (scene 1) on floating plinths around the circle → new cases after the wave
OLD_CASES = ['eclipse', 'candy', 'bitcoin', 'meme-vas', 'meme-ptichka', 'meme-veriti']
NEW_CASES = ['v2/case-oligarh', 'v2/case-zhiza', 'v2/case-sheikh', 'v2/case-baron', 'v2/case-mvl5lnnp', 'v2/case-mvl5ozts']
case_pairs = []
for i, (oc, nc) in enumerate(zip(OLD_CASES, NEW_CASES)):
    ang = math.radians(-150 + i * 60)
    R = 16.0
    x, y = R * math.cos(ang), R * math.sin(ang) + 4
    base = empty(f'case-spot-{i}', (x, y, 2.2))
    base.rotation_euler = (0, 0, math.atan2(-x, y - 30) * 0.5)
    o = voxelize(os.path.join(PUB, 'cases', oc + '.webp'), 'old-' + oc, 3.0, grid=36, depth=5)
    n = voxelize(os.path.join(PUB, 'cases', nc + '.webp'), 'new-' + nc.split('/')[-1], 3.4, grid=40, depth=5)
    for ob in (o, n):
        ob.parent = base
        bob(ob, 0.12, 70, i)
    # the wave reaches radius R at about this frame (wave: −2 at S4+4 → 70 at S4+200)
    hit = int(S4 + 4 + (R + 2) / 72 * 196)
    scatter(o, [(1, 0.0), (hit - 4, 0.0), (hit + 40, 1.0)], seed=i, spread=8)
    scatter(n, [(1, 1.0), (hit + 18, 1.0), (hit + 70, 0.0)], seed=i + 20, spread=8)
    hide_between(o, 1, hit + 42)
    hide_between(n, hit + 16, END)
    pedestal((x, y), r=1.6)
    case_pairs.append((o, n, base))

# Old «interface» screens floating above the plaza → shatter → icy new ones
SCR_OLD = mat_emit('screen-old', srgb('#ff3420'), 3.0)[0]
SCR_NEW = mat_ice('screen-new', glow=1.6)[0]
OLD_LABELS = ['КЕЙСЫ', 'АПГРЕЙД', 'КРАШ']
NEW_LABELS = ['НОВЫЙ ГОД', 'ЗИМНЯЯ ЛАВКА', 'АДВЕНТ']
for i, (ol, nl) in enumerate(zip(OLD_LABELS, NEW_LABELS)):
    x = (i - 1) * 13
    pos = (x, 26, 10 + (1 - abs(i - 1)) * 2)
    o = text_mesh(ol, 2.2, pos, SCR_OLD, extrude=0.15, name='ui-old-' + str(i))
    n = text_mesh(nl, 1.9, pos, SCR_NEW, extrude=0.18, name='ui-new-' + str(i))
    hit = int(S4 + 4 + (math.hypot(x, 26) + 2) / 72 * 196)
    scatter(o, [(1, 0.0), (hit - 4, 0.0), (hit + 40, 1.0)], seed=40 + i, spread=10)
    scatter(n, [(1, 1.0), (hit + 18, 1.0), (hit + 75, 0.0)], seed=60 + i, spread=10)
    hide_between(o, 1, hit + 42)
    hide_between(n, hit + 16, S6 + 60)

# The upgrader ring, large, floating behind the cast (a real game element made physical)
bpy.ops.mesh.primitive_torus_add(major_radius=7, minor_radius=0.5, major_segments=96, location=(0, 34, 12), rotation=(math.radians(90), 0, 0))
ring = bpy.context.object
ring.data.materials.append(mat_dual('ring-body', srgb('#1a0606'), srgb('#d8e8ff'), rough=(0.25, 0.15), metal=(0.8, 0.6), snow=False))
bpy.ops.mesh.primitive_torus_add(major_radius=7, minor_radius=0.56, major_segments=96, location=(0, 33.9, 12), rotation=(math.radians(90), 0, 0))
zone = bpy.context.object
bm = bmesh.new()
bm.from_mesh(zone.data)
for f in [f for f in bm.faces if not (f.calc_center_median().y < 0 and abs(math.atan2(f.calc_center_median().x, -f.calc_center_median().y)) < math.radians(55))]:
    bm.faces.remove(f)
bm.to_mesh(zone.data)
bm.free()
zone.data.materials.append(mat_emit('zone', srgb('#22e07a'), 8.0)[0])
kf(ring, 'rotation_euler', [(1, 0), (END, math.radians(-200))], index=1, interp='LINEAR')
kf(zone, 'rotation_euler', [(1, 0), (END, math.radians(-200))], index=1, interp='LINEAR')

# BC logo — huge, high above the plaza (scene 1) and the finale's hero
LOGO = voxelize(os.path.join(PUB, 'logo-bc.webp'), 'BC-logo', 7.0, grid=56, depth=6)
LOGO.location = (0, 40, 22)
bob(LOGO, 0.25, 90)

# Ice spikes that grow out of the ground behind the wave
ICE, ICE_P = mat_ice('ice-spike', glow=0.8)
spikes = []
for i in range(46):
    ang = random.uniform(0, 2 * math.pi)
    r = random.uniform(19, 42)
    x, y = r * math.cos(ang), r * math.sin(ang) + 4
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=random.uniform(0.5, 1.4), depth=random.uniform(3, 9), location=(x, y, 0))
    s = bpy.context.object
    s.rotation_euler = (random.uniform(-0.3, 0.3), random.uniform(-0.3, 0.3), random.uniform(0, 6))
    s.data.materials.append(ICE)
    hit = int(S4 + 4 + (r + 2) / 72 * 196)
    kf(s, 'scale', [(1, (0.001, 0.001, 0.001)), (hit, (0.001, 0.001, 0.001)), (hit + 22, (1, 1, 1))])
    spikes.append(s)

# A Christmas tree made of stacked cones + light bulbs (finale), hidden until the wave passes it
tree_m = mat_dual('tree', srgb('#0b3d22'), srgb('#0f4a2a'), rough=(0.6, 0.6))
TREE = empty('Tree', (0, 20, 0))
for k in range(6):
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=5.2 - k * 0.8, depth=3.6, location=(0, 20, 2.2 + k * 2.1))
    c = bpy.context.object
    c.data.materials.append(tree_m)
    c.parent = TREE
    c.location = (0, 0, 2.2 + k * 2.1)
bulb_cols = ['#ff3b3b', '#ffd23f', '#38bdf8', '#7cff8a', '#ffffff']
for k in range(70):
    h = random.uniform(1.2, 13)
    rr = max(0.4, 5.0 * (1 - h / 14.5)) * 0.95
    a = random.uniform(0, 2 * math.pi)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.18, location=(rr * math.cos(a), rr * math.sin(a), h))
    b = bpy.context.object
    b.data.materials.append(mat_emit('bulb', srgb(random.choice(bulb_cols)), 12.0)[0])
    b.parent = TREE
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.9, location=(0, 0, 15.3))
star = bpy.context.object
star.data.materials.append(mat_emit('star', srgb('#ffd23f'), 25.0)[0])
star.parent = TREE
kf(TREE, 'scale', [(1, (0.001,) * 3), (S4 + 90, (0.001,) * 3), (S4 + 130, (1.08,) * 3), (S4 + 140, (1, 1, 1))])

# ================================================================ THE ICE CORE (scenes 3–4)
CORE_M, CORE_P = mat_ice('core', glow=6.0, col=(0.5, 0.85, 1.0, 1))
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.0, location=(0, 4, 0))
CORE = bpy.context.object
CORE.scale = (1.2, 1.2, 2.4)
CORE.data.materials.append(CORE_M)
kf(CORE, 'location', [(1, (0, 4, -8)), (S3, (0, 4, -8)), (S3 + 90, (0, 4, 5)), (PULSE, (0, 4, 6)), (S4 + 60, (0, 4, 7)), (S6, (0, 4, 7)), (END, (0, 4, 8))])
kf(CORE, 'rotation_euler', [(1, 0), (END, math.radians(1200))], index=2, interp='LINEAR')
sock_kf(inp(CORE_P, 'Emission Strength'), [(S3, 2), (S3 + 120, 10), (PULSE - 6, 30), (PULSE, 120), (PULSE + 20, 18), (S4 + 200, 10)])
kf(CORE, 'scale', [(PULSE - 30, (1.2, 1.2, 2.4)), (PULSE - 4, (1.5, 1.5, 3.0)), (PULSE + 6, (1.0, 1.0, 2.0)), (PULSE + 24, (1.2, 1.2, 2.4))])
core_light = light('CoreLight', 'POINT', (0, 4, 6), 0, srgb('#7fd8ff'), size=1.0)
core_light.parent = None
kf(core_light.data, 'energy', [(1, 0), (S2 + 10, 0), (S2 + 160, 6000), (S3 + 100, 20000), (PULSE, 300000), (PULSE + 30, 40000), (S4 + 220, 25000)])
kf(core_light, 'location', [(S3, (0, 4, 1)), (S3 + 90, (0, 4, 5))])
# rings + shards around the core
RINGS = empty('CoreRings', (0, 4, 6))
kf(RINGS, 'location', [(S3, (0, 4, -6)), (S3 + 90, (0, 4, 5)), (S4 + 60, (0, 4, 7))])
for k in range(3):
    bpy.ops.mesh.primitive_torus_add(major_radius=3 + k * 1.4, minor_radius=0.05, major_segments=96)
    t = bpy.context.object
    t.data.materials.append(mat_emit('core-ring', srgb('#9fe6ff'), 10.0)[0])
    t.parent = RINGS
    t.rotation_euler = (random.uniform(0, 1.2), random.uniform(0, 1.2), 0)
    kf(t, 'rotation_euler', [(S3, 0), (END, math.radians(900 * (1 if k % 2 else -1)))], index=0, interp='LINEAR')
for k in range(28):
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.18, depth=1.1)
    sh = bpy.context.object
    sh.data.materials.append(ICE)
    sh.parent = RINGS
    a = k / 28 * 2 * math.pi
    r = random.uniform(4.5, 7.5)
    sh.location = (r * math.cos(a), r * math.sin(a), random.uniform(-2, 2))
    sh.rotation_euler = (random.uniform(0, 3), random.uniform(0, 3), a)
kf(RINGS, 'rotation_euler', [(S3, 0), (END, math.radians(1500))], index=2, interp='LINEAR')
kf(RINGS, 'scale', [(1, (0.01,) * 3), (S3 + 40, (0.01,) * 3), (S3 + 110, (1, 1, 1)), (PULSE - 3, (0.6, 0.6, 0.6)), (PULSE + 10, (2.5, 2.5, 2.5)), (PULSE + 40, (1.3, 1.3, 1.3))])

# Shockwave shell (scene 4)
WAVE_M, WAVE_E = mat_emit('shockwave', srgb('#bfefff'), 6.0, alpha_key=[(1, 0), (PULSE, 0), (PULSE + 2, 0.85), (S4 + 200, 0.0)])
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=24, radius=1.0, location=(0, 4, 0))
SHELL = bpy.context.object
SHELL.scale = (1, 1, 0.12)
SHELL.data.materials.append(WAVE_M)
kf(SHELL, 'scale', [(PULSE, (0.01, 0.01, 0.01)), (S4 + 4, (2, 2, 0.3)), (S4 + 200, (72, 72, 6))])
hide_between(SHELL, PULSE, S4 + 205)

# White flash plane in front of every camera (the reference's white-out after the crystal)
FLASH_M, _ = mat_emit('flash', (1, 1, 1, 1), 30.0, alpha_key=[(1, 0), (PULSE - 2, 0), (PULSE + 1, 1.0), (PULSE + 16, 0.0), (S6 + 150, 0.0), (S6 + 154, 0.7), (S6 + 172, 0.0)])

# ================================================================ SNOW
flake_m = mat_emit('flake', (0.9, 0.95, 1.0, 1), 3.0)[0]
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.06, location=(0, 0, -50))
FLAKE = bpy.context.object
FLAKE.data.materials.append(flake_m)


def snow_emitter(name, loc, size, count, start, end, life=260, vel=-2.0):
    bpy.ops.mesh.primitive_plane_add(size=size, location=loc)
    em = bpy.context.object
    em.name = name
    em.modifiers.new('ps', 'PARTICLE_SYSTEM')
    ps = em.particle_systems[0].settings
    ps.count = count
    ps.frame_start, ps.frame_end = start, end
    ps.lifetime = life
    ps.emit_from = 'FACE'
    ps.normal_factor = 0
    ps.object_align_factor = (0, 0, vel)
    ps.factor_random = 0.6
    ps.render_type = 'OBJECT'
    ps.instance_object = FLAKE
    ps.particle_size = 1.0
    ps.size_random = 0.7
    ps.effector_weights.gravity = 0.02
    em.show_instancer_for_render = False
    return em


snow_emitter('Snow-plaza', (0, 6, 28), 110, 6500, S2 - 40, END, life=300)
snow_emitter('Snow-blizzard', (0, 6, 30), 110, 14000, S6 - 80, END, life=200, vel=-6.0)
bpy.ops.object.effector_add(type='TURBULENCE', location=(0, 4, 10))
turb = bpy.context.object
turb.field.strength = 3
turb.field.size = 4
bpy.ops.object.effector_add(type='VORTEX', location=(0, 4, 0))
vort = bpy.context.object
kf(vort.field, 'strength', [(1, 0), (S3 + 30, 0), (PULSE, 12), (S4 + 40, 2), (S6, 0)])
bpy.ops.object.effector_add(type='WIND', location=(-40, 4, 10), rotation=(0, math.radians(90), 0))
wind = bpy.context.object
kf(wind.field, 'strength', [(1, 0), (S6 - 60, 0), (S6, 9), (END, 14)])

# ================================================================ PLAZA LIGHTING (ember → cold)
key_red = light('Key-ember', 'AREA', (-14, -16, 18), 9000, srgb('#ff3a1a'), size=12, rot=(math.radians(55), 0, math.radians(-40)))
rim_red = light('Rim-ember', 'AREA', (16, 30, 14), 7000, srgb('#ff5a2a'), size=14, rot=(math.radians(-60), 0, math.radians(150)))
key_ice = light('Key-ice', 'AREA', (-14, -16, 18), 0, srgb('#9fd6ff'), size=14, rot=(math.radians(55), 0, math.radians(-40)))
moon = light('Moon', 'SUN', (0, 0, 40), 0, srgb('#b9d4ff'), rot=(math.radians(50), math.radians(10), math.radians(200)))
kf(key_red.data, 'energy', [(1, 4500), (S2, 4500), (S2 + 120, 900), (S4 + 40, 600), (S4 + 140, 0)])
kf(rim_red.data, 'energy', [(1, 6000), (S2, 6000), (S2 + 120, 900), (S4 + 140, 0)])
kf(key_ice.data, 'energy', [(1, 0), (S4 + 40, 0), (S4 + 160, 6000)])
kf(moon.data, 'energy', [(1, 0), (S4 + 60, 0), (S4 + 180, 2.2)])
# ember spot lights under each character (old world)
for pic, h, (x, y) in CAST:
    sp = light('Up-' + pic, 'SPOT', (x, y - 3, 0.8), 1500, srgb('#ff4a20'), rot=(math.radians(-70), 0, 0))
    sp.data.spot_size = math.radians(55)
    kf(sp.data, 'energy', [(1, 500), (S2 + 60, 500), (S2 + 150, 100), (S4 + 60, 0), (S4 + 120, 900)])
    kf(sp.data, 'color', [(S4 + 60, srgb('#ff4a20')[:3]), (S4 + 61, srgb('#7fd8ff')[:3])])

fill = light('Fill-omen', 'AREA', (4, -15, 4.5), 0, srgb('#a9dcff'), size=4, rot=(math.radians(80), 0, math.radians(15)))
kf(fill.data, 'energy', [(S2 - 1, 0), (S2, 900), (S3 - 1, 1400), (S3, 0)], interp='CONSTANT')
# ================================================================ CHARACTER ACTING
sam = chars['sammyni-fatini']
for pic, ob in chars.items():
    bob(ob, 0.05, 50 + random.randint(0, 20), random.uniform(0, 6))
    base_rot = ob.rotation_euler.z
    # scene 2: they notice the glow — turn toward the centre, a small startled hop
    look = base_rot + (math.radians(38) if pic == 'sammyni-fatini' else (-0.5 if ob.location.x > 0 else 0.5) * (1 if ob.location.y < 4 else 0.4))
    turn = S2 + 40 + random.randint(0, 40)
    kf(ob, 'rotation_euler', [(1, base_rot), (turn, base_rot), (turn + 18, look)], index=2)
    z0 = ob.location.z
    kf(ob, 'location', [(turn, z0), (turn + 6, z0 + 0.5), (turn + 14, z0)], index=2)
    # finale: a celebration jump
    j = S6 + 40 + random.randint(0, 30)
    kf(ob, 'location', [(j, z0), (j + 8, z0 + 1.4), (j + 18, z0), (j + 24, z0 + 0.6), (j + 30, z0)], index=2)
# Sammyni's close-up: lean + tilt
kf(sam, 'rotation_euler', [(S2 + 60, 0), (S2 + 90, math.radians(-8)), (S2 + 160, math.radians(6))], index=1)

# ================================================================ SCENE 5 — the six vignettes (sets far from the plaza)
VIG_SETS = []
vig_floor = mat_dual('vig-floor', srgb('#0b1730'), srgb('#0b1730'), rough=(0.3, 0.3), snow=False)
TITLE_M = mat_ice('title', glow=3.5, col=(0.75, 0.92, 1.0, 1))[0]
GOLD_M = mat_emit('gold', srgb('#ffcf4a'), 5.0)[0]


def vig_set(i, title, sub=None):
    ox = 400 + i * 120
    bpy.ops.mesh.primitive_plane_add(size=80, location=(ox, 0, 0))
    bpy.context.object.data.materials.append(vig_floor)
    t = text3d(title, 1.4, (ox, 9, 11.2), TITLE_M, extrude=0.12)
    f0 = S5 + i * VIG
    kf(t, 'scale', [(f0, (0.6, 0.6, 0.6)), (f0 + 12, (1.05, 1.05, 1.05)), (f0 + 18, (1, 1, 1))])
    if sub:
        s = text3d(sub, 0.55, (ox, 9, 9.9), GOLD_M if 'ПЯТНИЦ' in title else TITLE_M, extrude=0.04)
        kf(s, 'scale', [(f0 + 6, (0.01,) * 3), (f0 + 20, (1, 1, 1))])
    a = light(f'vig{i}-key', 'AREA', (ox - 6, -8, 10), 4000, srgb('#9fd6ff'), size=8, rot=(math.radians(50), 0, math.radians(-30)))
    b = light(f'vig{i}-rim', 'AREA', (ox + 7, 12, 8), 5000, srgb('#38bdf8'), size=10, rot=(math.radians(-60), 0, math.radians(160)))
    snow_emitter(f'Snow-vig{i}', (ox, 4, 16), 40, 1500, f0 - 60, f0 + VIG + 10, life=140)
    VIG_SETS.append(ox)
    return ox, f0


# 5a Advent calendar — 25 windows open one after another
ox, f0 = vig_set(0, 'АДВЕНТ-КАЛЕНДАРЬ', '25 ОКОШЕК · КАЖДЫЙ ДЕНЬ ПОДАРОК')
door_m = mat_dual('door', srgb('#123866'), srgb('#123866'), rough=(0.4, 0.4), snow=False)
glow_m = mat_emit('inside', srgb('#ffb347'), 2.2)[0]
for k in range(25):
    r, c = divmod(k, 5)
    x, z = ox + (c - 2) * 2.2, 0.6 + (4 - r) * 1.95
    bpy.ops.mesh.primitive_cube_add(size=1.9, location=(x, 8.2, z))
    bpy.context.object.data.materials.append(glow_m)
    hinge = empty(f'hinge{k}', (x - 0.95, 7.1, z))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    d = bpy.context.object
    d.scale = (1.9, 0.1, 1.9)
    d.location = (0.95, 0, 0)
    d.parent = hinge
    d.data.materials.append(door_m)
    n = text3d(str(k + 1), 0.7, (0.95, -0.1, 0), TITLE_M, extrude=0.03)
    n.parent = hinge
    n.location = (0.95, -0.1, 0)
    op = f0 + 10 + k * 2
    kf(hinge, 'rotation_euler', [(op, 0), (op + 10, math.radians(-110))], index=2)

# 5b Зимняя лавка — the three key cases + falling snowflakes (the currency)
ox, f0 = vig_set(1, 'ЗИМНЯЯ ЛАВКА', 'СНЕЖИНКИ — КЛЮЧИ, БИЛЕТЫ, ТИТУЛ')
for k, (pic, nm) in enumerate((('case-snow', 'СНЕЖОК'), ('case-tree', 'ЁЛКА'), ('case-santa', 'ПОДАРОК САНТЫ'))):
    x = ox + (k - 1) * 5.2
    pedestal((x, 3))
    c = voxelize(os.path.join(PUB, 'winter', pic + '.webp'), 'shop-' + pic, 3.2, grid=40, depth=5)
    c.location = (x, 3, 0.7)
    kf(c, 'rotation_euler', [(f0, math.radians(-25)), (f0 + VIG, math.radians(25))], index=2)
    scatter(c, [(f0 - 1, 1.0), (f0 + 6 + k * 6, 1.0), (f0 + 34 + k * 6, 0.0)], seed=80 + k, spread=6)
    lab = text3d(nm, 0.42, (x, 1.2, 0.2), TITLE_M, extrude=0.03, rot=(math.radians(70), 0, 0))
flake_pic = os.path.join(PUB, 'winter', 'snow.webp')
for k in range(18):
    fl = voxelize(flake_pic, f'coin-flake{k}', 0.8, grid=16, depth=2)
    x, y = ox + random.uniform(-9, 9), random.uniform(-2, 6)
    st = f0 + random.randint(0, 40)
    kf(fl, 'location', [(st, (x, y, 14)), (st + 50, (x, y, 0.6))])
    kf(fl, 'rotation_euler', [(st, 0), (st + 50, math.radians(720))], index=2, interp='LINEAR')

# 5c 7 дней подряд — seven ice pillars light up in turn
ox, f0 = vig_set(2, '7 ДНЕЙ ПОДРЯД', 'ЗАХОДИ КАЖДЫЙ ДЕНЬ — НАГРАДА РАСТЁТ')
for k in range(7):
    x = ox + (k - 3) * 2.4
    hgt = 1.2 + k * 0.55
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 4, hgt / 2))
    p = bpy.context.object
    p.scale = (1.6, 1.6, hgt)
    pm, pp = mat_ice(f'pillar{k}', glow=0.1, col=(0.25, 0.6, 1.0, 1))
    p.data.materials.append(pm)
    on = f0 + 12 + k * 7
    sock_kf(inp(pp, 'Emission Strength'), [(on, 0.1), (on + 5, 2.6), (on + 12, 1.4)])
    num = text3d(str(k + 1), 0.8, (x, 3.1, hgt + 0.7), TITLE_M, extrude=0.05)
    kf(num, 'scale', [(on, (0.01,) * 3), (on + 6, (1, 1, 1))])
key7 = voxelize(os.path.join(PUB, 'winter', 'case-snow.webp'), 'streak-key', 2.0, grid=30, depth=4)
key7.location = (ox + 3 * 2.4, 4, 1.2 + 6 * 0.55 + 1.4)
scatter(key7, [(1, 1.0), (f0 + 58, 1.0), (f0 + 72, 0.0)], seed=99, spread=5)

# 5d Чёрная пятница — the black case under a golden spotlight
ox, f0 = vig_set(3, 'ЧЁРНАЯ ПЯТНИЦА', 'КАЖДУЮ ПЯТНИЦУ · +25% · ×3 СНЕЖИНКИ')
bc = voxelize(os.path.join(PUB, 'winter', 'case-black.webp'), 'black-case', 4.0, grid=44, depth=6)
bc.location = (ox, 3, 0.7)
pedestal((ox, 3), r=2.2)
kf(bc, 'rotation_euler', [(f0, math.radians(-35)), (f0 + VIG, math.radians(35))], index=2)
gsp = light('BF-spot', 'SPOT', (ox, 2, 14), 0, srgb('#ffcf4a'), size=0.5, rot=(0, 0, 0))
gsp.data.spot_size = math.radians(35)
kf(gsp.data, 'energy', [(f0, 0), (f0 + 10, 40000)])
for k in range(40):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.07, location=(ox + random.uniform(-4, 4), 3 + random.uniform(-2, 2), random.uniform(0.5, 8)))
    g = bpy.context.object
    g.data.materials.append(GOLD_M)
    kf(g, 'location', [(f0, tuple(g.location)), (f0 + VIG, (g.location.x, g.location.y, g.location.z + random.uniform(1, 3)))], interp='LINEAR')

# 5e Апгрейдер — the ring spins and lands in the zone (a real, honest chance)
ox, f0 = vig_set(4, 'АПГРЕЙДЕР', 'ЧЕСТНЫЙ ШАНС · ×2 = 50%')
bpy.ops.mesh.primitive_torus_add(major_radius=3.4, minor_radius=0.32, major_segments=96, location=(ox, 4, 4.2), rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(mat_ice('up-ring', glow=0.6)[0])
bpy.ops.mesh.primitive_torus_add(major_radius=3.4, minor_radius=0.36, major_segments=96, location=(ox, 3.95, 4.2), rotation=(math.radians(90), 0, 0))
uz = bpy.context.object
bm = bmesh.new()
bm.from_mesh(uz.data)
for f in [f for f in bm.faces if not (f.calc_center_median().y < 0)]:  # keep the bottom half: 50 %
    bm.faces.remove(f)
bm.to_mesh(uz.data)
bm.free()
uz.data.materials.append(mat_emit('up-zone', srgb('#22e07a'), 7.0)[0])
needle_piv = empty('needle', (ox, 3.7, 4.2))
bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.45, depth=1.1, location=(0, 0, 0))
nd = bpy.context.object
nd.parent = needle_piv
nd.location = (0, 0, -3.0)
nd.rotation_euler = (math.radians(180), 0, 0)
nd.data.materials.append(mat_emit('needle', (1, 1, 1, 1), 8.0)[0])
kf(needle_piv, 'rotation_euler', [(f0 + 5, 0), (f0 + VIG - 8, math.radians(-(360 * 5 + 200)))], index=1)
for fc in _fcurves(needle_piv.animation_data.action):
    for k in fc.keyframe_points:
        k.interpolation = 'BEZIER'
        k.easing = 'EASE_OUT'
stake = voxelize(os.path.join(B, 'meowl.webp'), 'up-stake', 1.6, grid=28)
stake.location = (ox - 5.2, 2, 0.2)
tgt = voxelize(os.path.join(B, 'dragon-cannelloni.webp'), 'up-target', 2.0, grid=28)
tgt.location = (ox + 5.2, 2, 0.2)

# 5f Winter Fuse — brainrots fly into the machine
ox, f0 = vig_set(5, 'WINTER FUSE', '3–4 БРЕЙНРОТА — ОДИН НОВЫЙ')
fm = voxelize(os.path.join(PUB, 'fuse', 'xmas', 'machine.webp'), 'fuse-machine', 6.0, grid=48, depth=8)
fm.location = (ox, 5, 0)
for k, pic in enumerate(('john-pork', 'skibidi-toilet', 'garama-and-madundung')):
    o = voxelize(os.path.join(B, pic + '.webp'), 'fuse-in-' + pic, 1.3, grid=24)
    sx = ox + (k - 1) * 5
    st = f0 + 8 + k * 8
    kf(o, 'location', [(st, (sx, 0, 0.2)), (st + 26, (ox, 5, 3.2))])
    kf(o, 'scale', [(st + 18, (1, 1, 1)), (st + 26, (0.01, 0.01, 0.01))])

# ================================================================ CAMERAS (one per shot, bound to markers)
CAMS = []


def camera(name, lens=35, fstop=2.8, focus=None):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_width = 36
    cd.clip_end = 600
    cam = link(bpy.data.objects.new(name, cd))
    if focus is not None:
        cd.dof.use_dof = True
        cd.dof.focus_object = focus
        cd.dof.aperture_fstop = fstop
    # flash plane in front of this camera
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -0.3))
    fp = bpy.context.object
    fp.scale = (2, 2, 1)
    fp.data.materials.append(FLASH_M)
    fp.parent = cam
    fp.location = (0, 0, -0.25)
    CAMS.append(cam)
    return cam


def shot(cam, target, frames_cam, frames_tgt, start, shake=0.0):
    aim(cam, target)
    kf(cam, 'location', frames_cam)
    kf(target, 'location', frames_tgt)
    m = scene.timeline_markers.new(cam.name, frame=start)
    m.camera = cam
    if shake:
        for fc in _fcurves(cam.animation_data.action):
            if fc.data_path == 'location':
                n = fc.modifiers.new('NOISE')
                n.scale = 6
                n.strength = shake


# S1 — slow flight over the old world
t1 = empty('t1', (0, 4, 3))
c1 = camera('Cam1-old', 28, 4.0, t1)
shot(c1, t1, [(S1, (-26, -34, 16)), (S1 + 120, (-12, -26, 8)), (S2 - 1, (-3, -22, 5))], [(S1, (0, 12, 8)), (S2 - 1, (0, 2, 3))], S1)
# S2 — omen: dim down, close-up on Sammyni turning to the glow
t2 = empty('t2', (0, -6, 2.4))
c2 = camera('Cam2-omen', 70, 1.8, t2)
shot(c2, t2, [(S2, (5, -16, 3.2)), (S2 + 90, (3.4, -12.5, 3.0)), (S3 - 1, (2.4, -11.6, 3.1))], [(S2, (0, -6, 2.6)), (S3 - 1, (0, -6, 2.4))], S2)
# S3 — awakening: low angle, the core rises, pulse with a shake
t3 = empty('t3', (0, 4, 4))
c3 = camera('Cam3-core', 24, 5.6, t3)
shot(c3, t3, [(S3, (-9, -12, 1.2)), (PULSE, (-6, -10, 2.2)), (S4 - 1, (-5, -9, 2.4))], [(S3, (0, 4, 1)), (S3 + 100, (0, 4, 5)), (S4 - 1, (0, 4, 6))], S3, shake=0.05)
# S4 — transformation: big crane up and around while the wave sweeps
t4 = empty('t4', (0, 4, 4))
c4 = camera('Cam4-wave', 20, 8.0, t4)
shot(c4, t4, [(S4, (-6, -18, 4)), (S4 + 130, (-34, -20, 18)), (S5 - 1, (-30, 18, 30))], [(S4, (0, 4, 5)), (S4 + 130, (4, 8, 4)), (S5 - 1, (0, 12, 6))], S4, shake=0.02)
# S5 — vignettes
for i, ox in enumerate(VIG_SETS):
    f0 = S5 + i * VIG
    tv = empty(f'tv{i}', (ox, 4, 3.5))
    cv = camera(f'Cam5-{i}', 32, 3.2, tv)
    side = 1 if i % 2 else -1
    shot(cv, tv, [(f0, (ox + side * 6, -17, 4.5)), (f0 + VIG - 1, (ox - side * 2.5, -13.5, 6.0))], [(f0, (ox, 5, 5.0)), (f0 + VIG - 1, (ox, 5, 5.8))], f0)
# S6 — finale: from the gathered cast, pull back and up to the logo and the titles
t6 = empty('t6', (0, 4, 3))
c6 = camera('Cam6-finale', 24, 6.0, t6)
shot(c6, t6, [(S6, (9, -22, 4)), (S6 + 95, (0, -38, 14)), (S6 + 150, (0, 6, 27.5)), (END, (0, 12, 28))], [(S6, (0, 2, 3)), (S6 + 95, (0, 18, 12)), (S6 + 150, (0, 40, 28.2)), (END, (0, 40, 28.2))], S6)

# Finale titles (in front of the logo), assembled from particles
tx = text_mesh('BRAINROTCRASH V2', 2.6, (0, 40, 27.0), TITLE_M, extrude=0.25, name='title-main')
scatter(tx, [(1, 1.0), (S6 + 120, 1.0), (S6 + 160, 0.0)], seed=7, spread=12)
hide_between(tx, S6 + 110, END)
tx2 = text_mesh('РЕВОЛЮЦИЯ НАЧИНАЕТСЯ', 1.3, (0, 40, 24.6), GOLD_M, extrude=0.12, name='title-sub')
scatter(tx2, [(1, 1.0), (S6 + 150, 1.0), (S6 + 185, 0.0)], seed=8, spread=10)
hide_between(tx2, S6 + 140, END)
tx3 = text_mesh('TEON STUDIO', 0.8, (0, 40, 23.0), TITLE_M, extrude=0.06, name='title-studio')
kf(tx3, 'scale', [(S6 + 175, (0.01,) * 3), (S6 + 190, (1, 1, 1))])
# the logo re-assembles from cubes at the start of the finale
scatter(LOGO, [(1, 0.0), (S6 - 40, 0.0), (S6, 1.0), (S6 + 30, 1.0), (S6 + 100, 0.0)], seed=3, spread=14)
kf(LOGO, 'location', [(S6, (0, 42, 26)), (S6 + 100, (0, 41, 29))])

logo_key = light('Logo-key', 'AREA', (0, 28, 30), 0, srgb('#cfe8ff'), size=10, rot=(math.radians(70), 0, 0))
kf(logo_key.data, 'energy', [(S6 - 1, 0), (S6, 9000)], interp='CONSTANT')
scene.render.use_overwrite = False
scene.render.use_placeholder = True
scene.camera = c1
scene.frame_set(1)
os.makedirs(os.path.join(OUT, 'out', 'frames'), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'trailer.blend'))
print('SAVED', len(bpy.data.objects), 'objects')
