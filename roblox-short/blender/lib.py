# Motor de Shorts estilo Roblox para Blender (Eevee). Z hacia arriba; los personajes miran hacia -Y en reposo.
# Cada fotograma: reset() -> shot.setup(ctx) -> apply(). El render usa un manejador frame_change_pre.
import bpy, bmesh, math, os, random
from mathutils import Vector, Euler, Quaternion, Matrix

PI = math.pi
HERE = os.path.dirname(os.path.abspath(__file__))
FACES = os.path.join(HERE, 'faces')

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def lerp(a, b, t): return a + (b - a) * t
def lerp3(a, b, t): return Vector(a).lerp(Vector(b), t)
def ease(t): t = clamp(t); return 4 * t * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2
def ease_out(t): t = clamp(t); return 1 - (1 - t) ** 3
def ease_in(t): t = clamp(t); return t * t * t
def seg(u, a, b): return clamp((u - a) / max(1e-6, b - a))

def hexcol(h, a=1.0):
    h = h.lstrip('#'); r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b), a)

# ------------------------------------------------------------------ escena
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 100
    sc.render.fps = 60
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
    sc.render.film_transparent = False
    ee = sc.eevee
    for k, v in [('taa_render_samples', 32), ('use_raytracing', True), ('use_shadows', True), ('shadow_ray_count', 2), ('shadow_step_count', 8),
                 ('use_volumetric_shadows', False), ('fast_gi_method', 'GLOBAL_ILLUMINATION'), ('use_fast_gi', True), ('fast_gi_resolution', '2'),
                 ('horizon_quality', 0.5), ('ray_tracing_method', 'SCREEN')]:
        try: setattr(ee, k, v)
        except Exception: pass
    try:
        ee.ray_tracing_options.resolution_scale = '2'
        ee.ray_tracing_options.use_denoise = True
    except Exception: pass
    vs = sc.view_settings
    for vt in ('Khronos PBR Neutral', 'Standard'):
        try: vs.view_transform = vt; break
        except Exception: pass
    vs.exposure = 0.0
    w = bpy.data.worlds.new('mundo'); sc.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld'); bg = nt.nodes.new('ShaderNodeBackground')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], bg.inputs['Color']); nt.links.new(bg.outputs[0], out.inputs[0])
    ramp.color_ramp.elements[0].position = 0.48; ramp.color_ramp.elements[1].position = 0.75
    W = {'sc': sc, 'world_ramp': ramp, 'world_bg': bg}
    cam_data = bpy.data.cameras.new('cam'); cam_data.sensor_fit = 'VERTICAL'; cam_data.clip_start = 0.05; cam_data.clip_end = 600
    cam = bpy.data.objects.new('cam', cam_data); sc.collection.objects.link(cam); sc.camera = cam
    W['cam'] = cam
    setup_compositor(sc)
    return W

def setup_compositor(sc):
    """Resplandor suave (bloom) en luces y pantallas."""
    try:
        tree = bpy.data.node_groups.new('comp', 'CompositorNodeTree')
        tree.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        rl = tree.nodes.new('CompositorNodeRLayers'); go = tree.nodes.new('NodeGroupOutput')
        gl = tree.nodes.new('CompositorNodeGlare')
        def setin(node, names, val):
            for n in names:
                if n in node.inputs:
                    try: node.inputs[n].default_value = val; return True
                    except Exception: pass
            return False
        try: gl.glare_type = 'BLOOM'
        except Exception: setin(gl, ['Type'], 'Bloom')
        setin(gl, ['Threshold'], 1.0); setin(gl, ['Strength'], 0.35); setin(gl, ['Size'], 0.6)
        try: gl.quality = 'HIGH'
        except Exception: pass
        tree.links.new(rl.outputs['Image'], gl.inputs['Image']); tree.links.new(gl.outputs['Image'], go.inputs[0])
        sc.compositing_node_group = tree
        sc.render.use_compositing = True
    except Exception as e:
        print('compositor no disponible:', e)

def set_sky(W, horizon, zenith, strength=1.0):
    r = W['world_ramp'].color_ramp
    r.elements[0].color = hexcol(horizon); r.elements[1].color = hexcol(zenith)
    W['world_bg'].inputs['Strength'].default_value = strength

# ------------------------------------------------------------------ colecciones
def coll(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c

CUR = {'c': None}
def use(c): CUR['c'] = c
def link(o, c=None): (c or CUR['c'] or bpy.context.scene.collection).objects.link(o); return o

# ------------------------------------------------------------------ materiales
_MATS = {}
def mat(color, rough=0.5, metal=0.0, emit=0.0, ecolor=None, alpha=1.0, coat=0.0, name=None, unique=False):
    key = (color, rough, metal, emit, ecolor, alpha, coat)
    if not unique and key in _MATS: return _MATS[key]
    m = bpy.data.materials.new(name or 'm'); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = hexcol(color)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = hexcol(ecolor or color); b.inputs['Emission Strength'].default_value = emit
    if coat:
        try: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.15
        except Exception: pass
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        try: m.surface_render_method = 'BLENDED'
        except Exception: pass
    m.diffuse_color = hexcol(color)
    if not unique: _MATS[key] = m
    return m

def plastic(color, rough=0.42): return mat(color, rough, coat=0.25)
def glow(color, k=4.0): return mat(color, 0.4, emit=k)

def set_emit(m, k, color=None):
    b = m.node_tree.nodes.get('Principled BSDF'); b.inputs['Emission Strength'].default_value = k
    if color: b.inputs['Emission Color'].default_value = hexcol(color)

def set_color(m, color):
    m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = hexcol(color)

def img_mat(path, alpha=True, emit=0.0, name='img', unique=True):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = load_img(path); tx.interpolation = 'Cubic'
    nt.links.new(tx.outputs['Color'], b.inputs['Base Color'])
    if alpha:
        nt.links.new(tx.outputs['Alpha'], b.inputs['Alpha'])
        try: m.surface_render_method = 'DITHERED'
        except Exception: pass
    if emit:
        nt.links.new(tx.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    b.inputs['Roughness'].default_value = 0.6
    m['tex'] = tx.name
    return m

_IMGS = {}
def load_img(path):
    if path not in _IMGS: _IMGS[path] = bpy.data.images.load(path, check_existing=True)
    return _IMGS[path]

def mat_set_img(m, path):
    tx = m.node_tree.nodes[m['tex']]; im = load_img(path)
    if tx.image != im: tx.image = im

# ------------------------------------------------------------------ geometría
def _bevel(o, w, seg=3):
    if w <= 0: return
    md = o.modifiers.new('bev', 'BEVEL'); md.width = w; md.segments = seg; md.limit_method = 'ANGLE'
    try: md.harden_normals = True
    except Exception: pass

def _mesh_box(sx, sy, sz):
    me = bpy.data.meshes.new('box'); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    return me

def box(size, loc=(0, 0, 0), m=None, bev=0.0, parent=None, rot=None, name='box', c=None):
    """Caja de tamaño `size` centrada en loc (bev = radio de bisel en metros)."""
    sx, sy, sz = size
    o = bpy.data.objects.new(name, _mesh_box(sx, sy, sz)); link(o, c)
    o.location = loc
    if rot: o.rotation_euler = rot
    if m: o.data.materials.append(m)
    if bev: _bevel(o, min(bev, min(size) * 0.49))
    if parent: o.parent = parent
    return o

def _prim(kind, m, loc, parent, c, name, **kw):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    if kind == 'cyl':
        bmesh.ops.create_cone(bm, cap_ends=True, segments=kw.get('seg', 24), radius1=kw['r1'], radius2=kw['r2'], depth=kw['h'])
    elif kind == 'sphere':
        bmesh.ops.create_uvsphere(bm, u_segments=kw.get('seg', 24), v_segments=max(8, kw.get('seg', 24) // 2), radius=kw['r'])
    elif kind == 'ico':
        bmesh.ops.create_icosphere(bm, subdivisions=kw.get('sub', 1), radius=kw['r'])
    elif kind == 'torus':
        R, r, s1, s2 = kw['R'], kw['r'], kw.get('seg', 32), kw.get('seg2', 12)
        verts = []
        for i in range(s1):
            a = 2 * PI * i / s1 * kw.get('arc', 1.0)
            row = []
            for j in range(s2):
                b = 2 * PI * j / s2
                row.append(bm.verts.new((math.cos(a) * (R + r * math.cos(b)), math.sin(a) * (R + r * math.cos(b)), r * math.sin(b))))
            verts.append(row)
        n = s1 if kw.get('arc', 1.0) >= 1 else s1 - 1
        for i in range(n):
            for j in range(s2):
                bm.faces.new((verts[i][j], verts[(i + 1) % s1][j], verts[(i + 1) % s1][(j + 1) % s2], verts[i][(j + 1) % s2]))
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = kind not in ('ico',) or kw.get('smooth', False)
    o = bpy.data.objects.new(name, me); link(o, c); o.location = loc
    if m: me.materials.append(m)
    if parent: o.parent = parent
    return o

def cyl(r, h, loc=(0, 0, 0), m=None, r2=None, seg=24, parent=None, rot=None, c=None, name='cyl'):
    o = _prim('cyl', m, loc, parent, c, name, r1=r, r2=r if r2 is None else r2, h=h, seg=seg)
    if rot: o.rotation_euler = rot
    return o
def sphere(r, loc=(0, 0, 0), m=None, seg=24, parent=None, scale=None, c=None, name='sph'):
    o = _prim('sphere', m, loc, parent, c, name, r=r, seg=seg)
    if scale: o.scale = scale
    return o
def ico(r, loc=(0, 0, 0), m=None, sub=1, parent=None, scale=None, c=None, name='ico', smooth=False):
    o = _prim('ico', m, loc, parent, c, name, r=r, sub=sub, smooth=smooth)
    if scale: o.scale = scale
    return o
def torus(R, r, loc=(0, 0, 0), m=None, parent=None, rot=None, arc=1.0, c=None, name='tor'):
    o = _prim('torus', m, loc, parent, c, name, R=R, r=r, arc=arc)
    if rot: o.rotation_euler = rot
    return o

def plane(w, h, loc=(0, 0, 0), m=None, parent=None, rot=None, c=None, name='plane'):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
    me.uv_layers.new(); uv = me.uv_layers[0].data
    for i, co in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv[i].uv = co
    o = bpy.data.objects.new(name, me); link(o, c); o.location = loc
    if rot: o.rotation_euler = rot
    if m: me.materials.append(m)
    if parent: o.parent = parent
    return o   # mira hacia -Y (normal -Y)

def face_strip(r, h, loc, m, parent, name='face', half_angle=0.87, cols=28):
    """Calcomanía curva (arco frontal de un cilindro de radio r) con UV: u = ángulo, v = altura. Mira hacia -Y."""
    me = bpy.data.meshes.new(name); verts, faces, uvs = [], [], []
    for i in range(cols + 1):
        a = -half_angle + 2 * half_angle * i / cols
        for j, z in enumerate((-h / 2, h / 2)): verts.append((r * math.sin(a), -r * math.cos(a), z))
    for i in range(cols):
        a0, a1 = i * 2, (i + 1) * 2
        faces.append((a0, a1, a1 + 1, a0 + 1))
    me.from_pydata(verts, [], faces); me.uv_layers.new(); uv = me.uv_layers[0].data
    for p in me.polygons:
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index; uv[li].uv = ((vi // 2) / cols, vi % 2)
        p.use_smooth = True
    o = bpy.data.objects.new(name, me); link(o); o.location = loc; o.parent = parent
    me.materials.append(m)
    return o

def empty(name='e', loc=(0, 0, 0), parent=None, c=None):
    o = bpy.data.objects.new(name, None); link(o, c); o.location = loc
    if parent: o.parent = parent
    return o

def text(body, size=1.0, loc=(0, 0, 0), m=None, extrude=0.05, rot=(PI / 2, 0, 0), parent=None, c=None, align='CENTER', name='txt'):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body; cu.size = size; cu.extrude = extrude; cu.align_x = align; cu.align_y = 'CENTER'
    try: cu.bevel_depth = min(0.02, extrude * 0.3)
    except Exception: pass
    o = bpy.data.objects.new(name, cu); link(o, c); o.location = loc; o.rotation_euler = rot
    if m: cu.materials.append(m)
    if parent: o.parent = parent
    return o

def point_light(loc, color='#ffffff', power=200, radius=0.2, c=None, name='pl', shadow=True):
    d = bpy.data.lights.new(name, 'POINT'); d.color = hexcol(color)[:3]; d.energy = power; d.shadow_soft_size = radius
    d.use_shadow = shadow
    o = bpy.data.objects.new(name, d); link(o, c); o.location = loc; return o

def spot_light(loc, target, color='#ffffff', power=800, angle=0.6, c=None, name='spot'):
    d = bpy.data.lights.new(name, 'SPOT'); d.color = hexcol(color)[:3]; d.energy = power; d.spot_size = angle; d.spot_blend = 0.4; d.shadow_soft_size = 0.3
    o = bpy.data.objects.new(name, d); link(o, c); o.location = loc; aim(o, target); return o

def sun_light(rot, color='#fff2dd', power=4.0, angle=3.0, name='sun', c=None):
    d = bpy.data.lights.new(name, 'SUN'); d.color = hexcol(color)[:3]; d.energy = power; d.angle = math.radians(angle)
    o = bpy.data.objects.new(name, d); link(o, c); o.rotation_euler = rot; return o

def area_light(loc, target, size=2.0, color='#ffffff', power=300, c=None, name='area'):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.color = hexcol(color)[:3]; d.energy = power
    o = bpy.data.objects.new(name, d); link(o, c); o.location = loc; aim(o, target); return o

def aim(o, target):
    d = Vector(target) - Vector(o.location)
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

_KIDS = None  # padre -> hijos; la jerarquía no cambia después de build (o.children recorre TODOS los objetos)
def set_hidden(o, hide):
    global _KIDS
    if _KIDS is None:
        _KIDS = {}
        for x in bpy.data.objects:
            if x.parent: _KIDS.setdefault(x.parent.name, []).append(x)
    if o.hide_render != hide: o.hide_render = hide
    if o.hide_viewport != hide: o.hide_viewport = hide
    for ch in _KIDS.get(o.name, ()): set_hidden(ch, hide)

def show(o, v=True): set_hidden(o, not v)

# ------------------------------------------------------------------ personajes R6 (unidades: 1 stud; altura 5.2 studs)
R6H = 5.2
def _hash(s):
    h = 2166136261
    for ch in s: h = ((h ^ ord(ch)) * 16777619) & 0xffffffff
    return h / 4294967296

class R6:
    def __init__(self, name, height=1.8, skin='#f1d3bd', shirt='#2f80ed', pants='#1b3a6b', shoes='#26272b', hair=None, hair_col='#3a2414',
                 sleeve=0.45, c=None, face_skin=None, kind='human'):
        self.name, self.base_h, self.kind = name, height, kind
        self.c = c or coll('ch_' + name)
        use(self.c)
        self.root = empty(name)
        self.body = empty(name + '_body', parent=self.root)
        self.f = height / R6H; self.body.scale = (self.f,) * 3
        sk, sh, pa, so = plastic(skin), plastic(shirt), plastic(pants, 0.55), plastic(shoes, 0.4)
        self.mats = {'skin': sk, 'shirt': sh, 'pants': pa}
        B = self.body
        self.torso = box((2, 1, 2), (0, 0, 3), sh, 0.12, B, name=name + '_torso')
        def joint(x, z): return empty(name + '_j', (x, 0, z), B)
        self.neck = joint(0, 4)
        # cabeza clásica de Roblox: cilindro vertical con bordes muy redondeados; la cara va pegada a la curva
        self.head = cyl(0.64, 1.22, (0, 0, 0.62), plastic(skin), seg=40, parent=self.neck, name=name + '_head')
        _bevel(self.head, 0.3, 8)
        self.face_m = img_mat(os.path.join(FACES, 'classic_0.png'), name=name + '_face')
        self.face = face_strip(0.647, 1.08, (0, 0, 0.6), self.face_m, self.neck, name=name + '_facep')
        self.sh_r, self.sh_l = joint(-1.5, 4), joint(1.5, 4)   # derecha del personaje = -X
        self.hip_r, self.hip_l = joint(-0.5, 2), joint(0.5, 2)
        for j in (self.sh_r, self.sh_l):
            box((1, 1, 2 * sleeve), (0, 0, -sleeve), sh, 0.1, j)
            box((0.96, 0.96, 2 * (1 - sleeve)), (0, 0, -2 * sleeve - (1 - sleeve)), sk, 0.1, j)
        for j in (self.hip_r, self.hip_l):
            box((1, 1, 1.6), (0, 0, -0.8), pa, 0.08, j)
            box((1.02, 1.04, 0.42), (0, -0.02, -1.79), so, 0.1, j)
        self.hand_r, self.hand_l = empty(name + '_hr', (0, 0, -2.0), self.sh_r), empty(name + '_hl', (0, 0, -2.0), self.sh_l)
        self.hair_col = hair_col
        if hair: self.make_hair(hair, hair_col)
        self.blink_phase = _hash(name) * 10; self.blink_period = 2.6 + _hash(name + 'p') * 1.8
        self.extras = {}
        self.reset()

    # ---- pelo (nunca tapa los ojos: todo queda detrás de y = -0.45 salvo el fleco alto)
    def make_hair(self, style, col):
        hm = plastic(col, 0.6); N = self.neck
        if style in ('curly', 'short', 'spiky', 'bun', 'long', 'gray'):
            box((1.36, 1.3, 0.42), (0, 0.02, 1.32), hm, 0.18, N)                 # casquete
            box((1.36, 0.5, 0.95), (0, 0.42, 0.85), hm, 0.15, N)                 # nuca
        if style == 'curly':
            rr = random.Random(_hash(self.name))
            for i in range(14):
                a = rr.random() * 2 * PI; x, y = math.cos(a) * 0.55, math.sin(a) * 0.5
                if y < -0.3: y = -0.3
                sphere(0.26 + rr.random() * 0.06, (x, y + 0.05, 1.38 + rr.random() * 0.12), hm, 12, N)
        if style == 'spiky':
            for i, x in enumerate((-0.45, -0.15, 0.15, 0.45)):
                o = cyl(0.2, 0.45, (x, 0.0, 1.62), hm, r2=0.02, seg=8, parent=N); o.rotation_euler = (0.3, x * 0.4, 0)
        if style == 'bun':
            sphere(0.38, (0, 0.35, 1.55), hm, 16, N)
        if style == 'long':
            box((0.3, 0.75, 1.5), (-0.68, 0.18, 0.35), hm, 0.12, N); box((0.3, 0.75, 1.5), (0.68, 0.18, 0.35), hm, 0.12, N)
            box((1.36, 0.35, 1.6), (0, 0.52, 0.35), hm, 0.12, N)
        if style == 'gray':
            box((0.25, 0.8, 0.5), (-0.67, 0.15, 0.85), hm, 0.1, N); box((0.25, 0.8, 0.5), (0.67, 0.15, 0.85), hm, 0.1, N)

    # ---- pose
    def reset(self):
        self.root.rotation_mode = 'XYZ'; self.root.rotation_euler = (0, 0, 0); self.root.location = (0, -999, -50)
        for j in (self.neck, self.sh_r, self.sh_l, self.hip_r, self.hip_l): j.rotation_euler = (0, 0, 0)
        self.expr, self.force_blink, self.no_blink, self.hide_legs = 'classic', False, False, False
        self.on = set()
        self.visible = False
        if self.body.scale.x != self.f: self.body.scale = (self.f,) * 3
        self.h = self.base_h

    def set_height(self, h):
        self.h = h; f = h / R6H; self.body.scale = (f,) * 3

    def place(self, x, y, z=0.0, face=None, yaw=None):
        """Coloca los pies en (x, y, z). face = punto (x, y) al que mira; yaw en radianes (0 = mira a -Y)."""
        self.visible = True
        self.root.location = (x, y, z)
        if face is not None:
            dx, dy = face[0] - x, face[1] - y
            yaw = math.atan2(dx, -dy)
        self.root.rotation_euler = (0, 0, yaw or 0)
        return self

    @property
    def yaw(self): return self.root.rotation_euler.z
    def fwd(self):
        a = self.yaw; return Vector((math.sin(a), -math.cos(a), 0))

    def arms(self, r, l): self.sh_r.rotation_euler.x = r; self.sh_l.rotation_euler.x = l
    def spread(self, r, l): self.sh_r.rotation_euler.y = r; self.sh_l.rotation_euler.y = -l
    def legs(self, r, l): self.hip_r.rotation_euler.x = r; self.hip_l.rotation_euler.x = l
    def look(self, down=0.0, turn=0.0, tilt=0.0): self.neck.rotation_euler = (down, tilt, turn)

    def pose(self, name, t=0.0, k=1.0):
        s = math.sin
        if name == 'walk': w = s(t * 9) * 0.7 * k; self.legs(w, -w); self.arms(-w, w)
        elif name == 'run': w = s(t * 14) * k; self.legs(w, -w); self.arms(-w, w)
        elif name == 'sneak':
            w = s(t * 5) * 0.35; self.legs(w, -w); self.arms(-1.0, -1.0); self.spread(0.25, 0.25)
            self.root.location.z += 0.03 + abs(s(t * 5)) * 0.03
        elif name == 'sit': self.legs(-PI / 2, -PI / 2)
        elif name == 'point': self.arms(0, -PI / 2)
        elif name == 'armsUp': self.arms(-PI * 0.95, -PI * 0.95)
        elif name == 'shrug': self.arms(-0.4, -0.4); self.spread(0.9 * k, 0.9 * k); self.look(0, 0, 0.18 * k)
        elif name == 'hold': self.arms(-PI * 0.42, -PI * 0.42)
        elif name == 'kneel':
            self.legs(PI / 2, PI / 2); self.root.location.z -= 1.5 * self.f * k
        elif name == 'climb': w = s(t * 6); self.arms(-PI * 0.9 + w * 0.3, -PI * 0.9 - w * 0.3); self.legs(-0.5 + w * 0.4, -0.5 - w * 0.4)
        elif name == 'clap': w = abs(s(t * 14)); self.arms(-PI * 0.45, -PI * 0.45); self.spread(-0.25 + w * 0.3, -0.25 + w * 0.3)
        elif name == 'throw':
            a = -PI * 0.9 + k * PI * 0.65; self.arms(-0.2, a)

    def lie(self, x, y, z, yaw):
        """Acostado boca arriba: pies en (x, y), cabeza hacia -fwd."""
        self.place(x, y, z, yaw=yaw)
        self.root.rotation_euler = (-PI / 2, 0, yaw)   # cara hacia arriba; cabeza hacia atrás
        self.root.location.z = z + 0.5 * self.f

    def head_world(self):
        bpy.context.view_layer.update()
        return self.head.matrix_world.translation.copy()

    def point_world(self, local):
        bpy.context.view_layer.update()
        return self.body.matrix_world @ Vector(local)

    def apply(self, T):
        set_hidden(self.root, not self.visible)
        if not self.visible: return
        for k, o in self.extras.items():
            if k not in self.on: set_hidden(o, True)
        if self.hide_legs: set_hidden(self.hip_r, True); set_hidden(self.hip_l, True)
        ph = (T + self.blink_phase) % self.blink_period
        blink = (self.force_blink or ph < 0.13) and not self.no_blink and self.expr not in ('spiral', 'evil')
        e = self.expr
        if e == 'sleepy': blink = True
        mat_set_img(self.face_m, os.path.join(FACES, f'{e}_{1 if blink else 0}.png'))

# ------------------------------------------------------------------ cámara
class Cam:
    def __init__(self, W): self.o = W['cam']
    def set(self, pos, look, fov=40, dof=None, roll=0.0):
        o = self.o; o.location = pos
        d = Vector(look) - Vector(pos)
        q = d.to_track_quat('-Z', 'Y')
        if roll: q = q @ Quaternion((0, 0, 1), roll)
        o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q
        o.data.angle = math.radians(fov)
        cd = o.data.dof
        if dof:
            cd.use_dof = True; cd.focus_distance = max(0.1, d.length); cd.aperture_fstop = dof
        else: cd.use_dof = False
