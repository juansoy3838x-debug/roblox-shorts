# Historia: "La última palabra de mi papá: dos" (65.3 s) — Blender/Eevee, color estándar (sin neón, poco brillo).
import bpy, math, random, os
from mathutils import Vector
from lib import *
from props import checker_mat, stripes_mat, bed, tree, bush, room

DURATION = 65.28
FPS = 60
HOSP = Vector((0, 300, 0)); STUDY = Vector((300, 0, 0)); WED = Vector((300, 300, 0)); EXT = Vector((0, 0, 0))
LIV = Vector((-300, 0, 0)); ATTIC = Vector((-300, 300, 0)); NURS = Vector((0, -300, 0)); OFF = Vector((300, -300, 0))
W = {}; C = {}; SETS = {}
PHOTO_A = os.path.join(HERE, 'photo_a.png'); PHOTO_B = os.path.join(HERE, 'photo_b.png')

def V(o, x, y, z=0): return (o.x + x, o.y + y, o.z + z)
def M(col, r=0.7, **kw): return mat(col, r, **kw)

def tri_prism(w, h, depth, loc, m, c=None, name='prism'):
    """Prisma triangular: triángulo en XZ (base w, alto h, base en z=0 local) extruido en Y."""
    me = bpy.data.meshes.new(name); d = depth / 2
    vs = [(-w / 2, -d, 0), (w / 2, -d, 0), (0, -d, h), (-w / 2, d, 0), (w / 2, d, 0), (0, d, h)]
    fs = [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
    me.from_pydata(vs, [], fs); me.materials.append(m)
    o = bpy.data.objects.new(name, me); link(o, c); o.location = loc; return o

# ---------------------------------------------------------------- construcción
def build():
    W.update(reset_scene())
    sc = W['sc']; vs = sc.view_settings
    for vt in ('AgX', 'Filmic', 'Standard'):
        try: vs.view_transform = vt; break
        except Exception: pass
    for lk in ('AgX - Medium High Contrast', 'AgX - Base Contrast', 'Medium High Contrast', 'None'):
        try: vs.look = lk; break
        except Exception: pass
    tree_ = sc.compositing_node_group
    if tree_:
        for n in tree_.nodes:
            if n.bl_idname == 'CompositorNodeGlare':
                for k, v in (('Strength', 0.08), ('Threshold', 2.0)):
                    if k in n.inputs: n.inputs[k].default_value = v
    W['sun'] = sun_light((math.radians(52), 0, math.radians(30)), '#fff3e2', 3.0, 2.0)
    W['moon'] = sun_light((math.radians(55), 0, math.radians(-140)), '#a9b8d6', 0.0, 2.0, name='luna')
    for n in ('hosp', 'study', 'wed', 'ext', 'liv', 'attic', 'nurs', 'off'): SETS[n] = coll('set_' + n)
    build_hosp(); build_study(); build_wed(); build_ext(); build_liv(); build_attic(); build_nurs(); build_off()
    build_cast()

def build_hosp():
    c = SETS['hosp']; use(c); O = HOSP
    room(O.x - 3.5, O.x + 3.5, O.y - 3.5, O.y + 3.5, 3.0, M('#c5d0cc', 0.85), checker_mat('#d3cfc3', '#c2bdb0', 1.5, 0.6, 'piso_h'), c)
    W['hbed'], W['hblank'] = bed(O.x, O.y + 1.6, 0, '#8ea3b5', c)
    for sx in (-0.68, 0.68): box((0.05, 1.6, 0.05), V(O, sx, 1.3, 0.95), M('#b8bcc0', 0.3, metal=0.8), 0.01)  # barandales
    # monitor cardiaco
    mon = W['mon'] = empty('monitor', V(O, 1.25, 2.55, 0)); mon.rotation_euler.z = -0.6
    cyl(0.03, 1.25, (0, 0, 0.62), M('#9aa0a6', 0.3, metal=0.7), parent=mon, seg=10)
    box((0.62, 0.22, 0.46), (0, 0, 1.45), M('#2c3035', 0.5), 0.03, mon)
    box((0.52, 0.01, 0.34), (0, -0.112, 1.47), M('#0b1410', 0.4, emit=0.25, ecolor='#0e2a1c'), 0, mon)
    gm = M('#6ee39a', 0.4, emit=3.0)
    W['ecg'] = [sphere(0.012, (0, -0.12, 1.45), gm, 8, mon) for _ in range(26)]
    box((0.5, 0.004, 0.003), (0, -0.118, 1.38), M('#2f6b48', 0.4, emit=0.6), 0, mon)
    # suero, silla, ventana con persiana
    cyl(0.025, 1.9, V(O, -1.15, 2.65, 0.95), M('#9aa0a6', 0.3, metal=0.7), seg=10)
    box((0.18, 0.06, 0.28), V(O, -1.15, 2.6, 1.75), M('#dfe9ee', 0.1, alpha=0.7), 0.03)
    box((0.6, 0.6, 0.06), V(O, 2.4, 0.2, 0.46), M('#6d7b88'), 0.03); box((0.6, 0.08, 0.6), V(O, 2.4, 0.5, 0.78), M('#6d7b88'), 0.03)
    box((0.06, 1.8, 1.4), V(O, 3.42, 0.8, 1.7), M('#dce6f0', 0.3, emit=1.2, ecolor='#e6eef8'), 0)
    for k in range(9): box((0.04, 1.85, 0.05), V(O, 3.37, 0.8, 1.1 + k * 0.15), M('#e9e7e2', 0.6), 0)
    box((0.9, 0.05, 1.2), V(O, -2.2, 3.47, 1.6), M('#c4b79c'), 0.02)   # cuadro
    box((1.1, 0.12, 2.2), V(O, -1.8, -3.48, 1.1), M('#8b8f94'), 0.02)  # puerta
    area_light(V(O, 0, 0.8, 2.9), V(O, 0, 0.8, 0), 2.5, '#eef2fa', 260, c)
    area_light(V(O, 3.2, 0.8, 1.7), V(O, 0, 1.2, 0.8), 1.5, '#d6e4ff', 160, c)

def build_study():
    c = SETS['study']; use(c); O = STUDY
    room(O.x - 3, O.x + 3, O.y - 3, O.y + 3, 2.8, M('#7f8595', 0.9), M('#6b5442', 0.6), c)
    wood = M('#5e4634', 0.55)
    box((1.9, 0.75, 0.05), V(O, 0, 2.5, 0.76), wood, 0.01)
    for sx in (-0.88, 0.88): box((0.05, 0.7, 0.74), V(O, sx, 2.5, 0.37), wood, 0.01)
    box((2.3, 0.05, 1.3), V(O, 0, 2.97, 1.75), M('#a8865c', 0.9), 0.02)
    rr = random.Random(4); pts = []
    for k in range(9):
        x, z = rr.uniform(-0.95, 0.95), rr.uniform(1.25, 2.25); pts.append((x, z))
        box((0.22, 0.01, 0.28), V(O, x, 2.94, z), M('#e6e0cf', 0.8), 0, rot=(0, rr.uniform(-0.15, 0.15), 0))
        sphere(0.018, V(O, x, 2.92, z + 0.11), M('#b33a3a', 0.4), 8)
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0); a = math.atan2(z1 - z0, x1 - x0)
        box((L, 0.005, 0.008), V(O, (x0 + x1) / 2, 2.915, (z0 + z1) / 2 + 0.11), M('#9b2f2f', 0.5), 0, rot=(0, -a, 0))
    for k in range(5): box((0.3, 0.22, 0.04), V(O, -0.6 + k * 0.05, 2.45, 0.8 + k * 0.04), M(['#e6e0cf', '#d8d2c0'][k % 2], 0.8), 0, rot=(0, 0, k * 0.2))
    cyl(0.05, 0.1, V(O, 0.45, 2.3, 0.84), M('#ffffff', 0.4), seg=14)
    lm = empty('lampara', V(O, 0.75, 2.6, 0.79), c=c)
    cyl(0.1, 0.03, (0, 0, 0.015), M('#2d2f33', 0.4), parent=lm, seg=16); cyl(0.015, 0.45, (0, 0, 0.24), M('#2d2f33', 0.4), parent=lm, seg=8)
    cyl(0.14, 0.16, (0, -0.05, 0.47), M('#2d2f33', 0.4), r2=0.05, parent=lm, seg=16)
    sphere(0.04, (0, -0.05, 0.4), M('#ffe2b0', 0.3, emit=6), 10, lm)
    W['study_lamp'] = point_light(V(O, 0.7, 2.45, 1.1), '#ffcf96', 55, 0.15, c)
    box((0.6, 0.6, 0.06), V(O, 0, 1.55, 0.47), M('#3a3f4a'), 0.03); box((0.6, 0.08, 0.6), V(O, 0, 1.22, 0.8), M('#3a3f4a'), 0.03)
    for sx in (-0.25, 0.25):
        for sy in (1.32, 1.78): cyl(0.025, 0.44, V(O, sx, sy, 0.22), M('#222428'), seg=8)
    box((0.06, 1.4, 1.2), V(O, 2.92, 0.4, 1.6), M('#1b2538', 0.3, emit=0.5, ecolor='#22324f'), 0)
    box((0.9, 0.4, 1.9), V(O, -2.7, 1.0, 0.95), M('#4d3b2e'), 0.02)
    for k in range(8): box((0.05, 0.3, 0.32), V(O, -2.45, 0.7 + k * 0.08, 1.6), M(['#6d4b4b', '#4b5d6d', '#5d6d4b', '#7a6a4f'][k % 4]), 0.005)
    area_light(V(O, 0, 0, 2.7), V(O, 0, 0, 0), 3.0, '#a9b6d4', 45, c)

def build_wed():
    c = SETS['wed']; use(c); O = WED
    box((80, 80, 0.2), V(O, 0, 0, -0.1), M('#86a06c', 0.9), 0)
    white = M('#f1eee7', 0.5)
    for sx in (-1.35, 1.35): cyl(0.07, 2.5, V(O, sx, 0.9, 1.25), white, seg=12)
    torus(1.35, 0.07, V(O, 0, 0.9, 2.5), white, rot=(PI / 2, 0, 0), arc=0.5)
    rr = random.Random(2)
    for k in range(40):
        a = rr.uniform(0, PI); r = 1.35
        sphere(0.1 + rr.random() * 0.05, V(O, math.cos(a) * r, 0.9 + rr.uniform(-0.1, 0.1), 2.5 + math.sin(a) * r), M(rr.choice(['#e8c9cf', '#f4f1ea', '#d9aab4', '#c9d9b8']), 0.6), 10)
    for k in range(10): sphere(0.12, V(O, (-1.35 if k < 5 else 1.35) + rr.uniform(-0.1, 0.1), 0.9, 0.4 + (k % 5) * 0.45), M(rr.choice(['#e8c9cf', '#f4f1ea', '#c9d9b8']), 0.6), 10)
    box((1.2, 12, 0.02), V(O, 0, -5.0, 0.01), M('#e9e4da', 0.8), 0)
    W['wed_chairs'] = []
    for row in range(4):
        for sx in (-1, 1):
            for k in range(3):
                x = sx * (1.1 + k * 0.65); y = -3.0 - row * 1.1
                box((0.5, 0.5, 0.05), V(O, x, y, 0.46), white, 0.02); box((0.5, 0.05, 0.5), V(O, x, y - 0.24, 0.72), white, 0.02)
                W['wed_chairs'].append((O.x + x, O.y + y))
    for x in (-7, -4.5, 5, 7.5): tree(O.x + x, O.y + 6 + abs(x) * 0.3, c, 2.6, 1.5, '#5f8a4f')
    for x in range(-10, 11, 2): bush(O.x + x, O.y + 4.5, c, '#5e8650', flowers=False)
    W['petals'] = [sphere(0.025, (0, 0, 0), M(['#e8c9cf', '#f4f1ea'][k % 2], 0.6), 6, scale=(1, 1, 0.3)) for k in range(30)]

def build_ext():
    c = SETS['ext']; use(c); O = EXT
    box((200, 200, 0.2), (0, 0, -0.1), M('#7a8f63', 0.95), 0)
    box((200, 6, 0.04), (0, -10, 0.02), M('#4f5156', 0.85), 0)
    box((1.6, 10, 0.03), (0, -1.0, 0.02), M('#9c968a', 0.85), 0)
    wall = M('#a49d8f', 0.85); trim = M('#e2ddd2', 0.6); dark = M('#45444b', 0.7)
    box((10, 7.6, 6.4), (0, 8.4, 3.2), wall, 0.03)                     # cuerpo
    box((4.25, 0.2, 6.4), (-2.875, 4.1, 3.2), wall, 0.01); box((4.25, 0.2, 6.4), (2.875, 4.1, 3.2), wall, 0.01)
    box((1.5, 0.2, 4.0), (0, 4.1, 4.4), wall, 0.01)
    box((1.5, 0.38, 2.4), (0, 4.4, 1.2), M('#08080a', 1.0), 0)          # vacío tras la puerta
    hinge = W['door'] = empty('bisagra', (-0.7, 4.02, 0))
    box((1.38, 0.08, 2.36), (0.69, 0, 1.18), M('#5a4232', 0.6), 0.02, hinge)
    sphere(0.05, (1.2, -0.07, 1.1), M('#b89b5e', 0.3, metal=0.8), 10, hinge)
    box((1.8, 0.25, 0.15), (0, 3.98, 2.48), trim, 0.02)
    tri_prism(10.8, 2.9, 8.6, (0, 8.25, 6.4), dark, c, 'techo')
    tri_prism(9.6, 2.5, 0.12, (0, 4.0, 6.4), wall, c, 'hastial')
    W['extwin'] = M('#2a3038', 0.15, emit=0.0, ecolor='#ffcf8a')
    cyl(0.5, 0.1, (0, 3.92, 7.35), W['extwin'], rot=(PI / 2, 0, 0), seg=28); torus(0.5, 0.06, (0, 3.9, 7.35), trim, rot=(PI / 2, 0, 0))
    for x in (-3, 3):
        for z in (1.9, 4.7):
            box((1.4, 0.08, 1.3), (x, 3.96, z), W['extwin'], 0)
            box((1.6, 0.14, 0.1), (x, 3.95, z + 0.7), trim, 0.02); box((1.6, 0.3, 0.1), (x, 3.9, z - 0.7), trim, 0.02)
            box((0.06, 0.12, 1.3), (x, 3.94, z), trim, 0)
            for sx in (-0.95, 0.95): box((0.45, 0.08, 1.4), (x + sx, 3.95, z), M('#4f5a5e', 0.7), 0.02)
    box((2.4, 1.2, 0.3), (0, 3.4, 0.15), M('#8e887d', 0.85), 0.03); box((2.0, 0.5, 0.15), (0, 2.6, 0.075), M('#8e887d', 0.85), 0.02)
    W['porch_l'] = point_light((0, 3.2, 2.9), '#ffcf8a', 0, 0.2, c)
    # cerca, árbol seco, arbustos crecidos, buzón
    for x in [i * 0.6 for i in range(-16, 17)]:
        if abs(x) > 0.9: box((0.1, 0.06, 0.8), (x, -5.0, 0.4), M('#8d8a83', 0.8), 0.01)
    for s in (-1, 1): box((9.0, 0.05, 0.08), (s * 5.4, -5.0, 0.55), M('#8d8a83', 0.8), 0)
    tm = M('#4a3f36', 0.9)
    cyl(0.22, 4.5, (-6.5, 1.5, 2.25), tm, seg=10)
    for a, l, z in ((0.7, 2.2, 3.6), (-0.6, 1.8, 3.0), (0.3, 1.6, 4.3), (-1.1, 1.4, 4.0)):
        b = cyl(0.07, l, (-6.5 + math.sin(a) * l / 2, 1.5, z + math.cos(a) * l / 2), tm, seg=8); b.rotation_euler = (0, a, 0)
    for x, y in ((-4.5, 3.4), (-3.2, 3.6), (3.4, 3.5), (4.6, 3.3), (-5.6, 2.0), (5.5, 2.4)): bush(x, y, c, '#53704a', flowers=False)
    cyl(0.05, 1.1, (1.8, -4.6, 0.55), M('#3d3d40'), seg=8); box((0.3, 0.5, 0.3), (1.8, -4.6, 1.2), M('#5d6a73', 0.5), 0.05)
    for x, y, h in ((-18, 14, 5), (16, 15, 6), (-30, 20, 7), (28, 22, 6)): tree(x, y, c, h * 0.5, 1.8, '#4f6e45')
    W['ext_moonball'] = sphere(3, (-30, 90, 40), M('#e9ecf2', 0.5, emit=3.0), 24)

def build_liv():
    c = SETS['liv']; use(c); O = LIV
    room(O.x - 4.5, O.x + 4.5, O.y - 4, O.y + 4, 3.0, stripes_mat('#b5a68b', '#ab9b7f', 9, 'X', 'tapiz'), M('#6b5040', 0.55), c, skip=('W',))
    wallm = stripes_mat('#b5a68b', '#ab9b7f', 9, 'Y', 'tapiz2')
    box((0.2, 5.4, 3.0), V(O, -4.6, -1.3, 1.5), wallm, 0); box((0.2, 1.4, 3.0), V(O, -4.6, 3.3, 1.5), wallm, 0); box((0.2, 1.2, 0.8), V(O, -4.6, 2.0, 2.6), wallm, 0)
    box((3, 1.4, 0.1), V(O, -6.1, 2.0, -0.05), M('#5e4637', 0.6), 0); box((0.2, 1.4, 3), V(O, -7.6, 2.0, 1.5), wallm, 0)  # pasillo
    W['hall_l'] = point_light(V(O, -6.0, 2.0, 2.6), '#ffd9a0', 0, 0.2, c)
    # tele
    box((1.9, 0.5, 0.55), V(O, 0, 3.6, 0.275), M('#3e3330', 0.6), 0.02)
    box((1.6, 0.1, 0.95), V(O, 0, 3.62, 1.1), M('#1c1d20', 0.4), 0.02)
    W['tvm'] = M('#4b6e96', 0.3, emit=0.0, ecolor='#6f93c4', unique=True)
    box((1.5, 0.01, 0.85), V(O, 0, 3.565, 1.1), W['tvm'], 0)
    W['tv_l'] = area_light(V(O, 0, 3.3, 1.1), V(O, 0, 0, 0.9), 1.4, '#88aee0', 0, c)
    # sillón (mira a la tele, +Y)
    sof = M('#6b7c87', 0.85)
    box((2.4, 0.95, 0.42), V(O, 0, 0.2, 0.21), sof, 0.08); box((2.4, 0.3, 0.95), V(O, 0, -0.28, 0.5), sof, 0.1)
    for sx in (-1.25, 1.25): box((0.3, 0.95, 0.66), V(O, sx, 0.2, 0.33), sof, 0.08)
    for sx in (-0.55, 0.55): box((1.05, 0.85, 0.12), V(O, sx, 0.25, 0.46), M('#75878f', 0.85), 0.05)
    box((1.25, 0.65, 0.05), V(O, 0, 1.5, 0.42), M('#5b4232', 0.5), 0.01)
    for sx in (-0.55, 0.55):
        for sy in (1.25, 1.75): cyl(0.03, 0.4, V(O, sx, sy, 0.2), M('#5b4232'), seg=8)
    W['tbl'] = tb = empty('cosas_mesa', (0, 0, 0))
    gc = box((0.36, 0.34, 0.1), V(O, -0.25, 1.45, 0.5), M('#2b2e34', 0.6), 0.05, tb); box((0.3, 0.2, 0.02), V(O, -0.25, 1.24, 0.46), M('#2b2e34', 0.6), 0.01, tb)
    for sx in (0.22, 0.36): box((0.12, 0.02, 0.06), V(O, sx, 1.5, 0.46), M('#0c0c0f', 0.1), 0.01, tb)
    box((0.3, 0.02, 0.012), V(O, 0.29, 1.5, 0.48), M('#0c0c0f', 0.1), 0, tb)
    cyl(0.05, 0.1, V(O, 0.1, 1.65, 0.5), M('#e9e5dd', 0.5), seg=14)
    # sillita, lámpara de pie, cuadros, ventana, puerta
    box((0.9, 0.85, 0.42), V(O, 2.9, -1.4, 0.21), M('#7b5e52', 0.85), 0.08); box((0.25, 0.85, 0.9), V(O, 3.3, -1.4, 0.45), M('#7b5e52', 0.85), 0.08)
    cyl(0.025, 1.55, V(O, -1.9, -0.5, 0.78), M('#2d2f33', 0.4), seg=8); cyl(0.2, 0.06, V(O, -1.9, -0.5, 0.03), M('#2d2f33', 0.4), seg=16)
    W['lshade'] = M('#e8d8b8', 0.7, emit=0.0, ecolor='#ffcf96', unique=True)
    cyl(0.24, 0.3, V(O, -1.9, -0.5, 1.6), W['lshade'], r2=0.16, seg=20)
    W['floor_l'] = point_light(V(O, -1.9, -0.5, 1.5), '#ffcb8a', 0, 0.2, c)
    for x, w, h in ((-2.3, 0.6, 0.8), (2.4, 0.8, 0.6)): box((w, 0.04, h), V(O, x, 3.97, 1.8), M('#5b4232'), 0.01); box((w - 0.12, 0.01, h - 0.12), V(O, x, 3.945, 1.8), M('#9fa68e'), 0)
    W['livwin'] = M('#c9d6e3', 0.2, emit=1.0, ecolor='#d8e2ee', unique=True)
    box((0.06, 1.6, 1.4), V(O, 4.47, 1.2, 1.6), W['livwin'], 0)
    for sy in (0.25, 2.15): box((0.1, 0.45, 2.0), V(O, 4.38, sy, 1.55), M('#7e5f5f', 0.9), 0.02)
    box((1.2, 0.08, 2.2), V(O, 3.0, -3.96, 1.1), M('#5a4232', 0.6), 0.02)
    W['liv_amb'] = area_light(V(O, 0, -1.0, 2.9), V(O, 0, 0.5, 0), 4.0, '#8296bd', 0, c)
    W['liv_ceil'] = area_light(V(O, 0, 0, 2.9), V(O, 0, 0, 0), 3.0, '#fff1df', 0, c)
    W['liv_win_l'] = area_light(V(O, 4.2, 1.2, 1.7), V(O, 0, 0.5, 0.8), 1.4, '#e6eefc', 0, c)
    # sábanas que tapan los muebles (cuando entra por primera vez)
    sh = M('#e8e5dd', 0.9)
    W['sheets'] = [box((2.7, 1.25, 1.0), V(O, 0, 0.0, 0.5), sh, 0.25), box((1.1, 1.1, 1.0), V(O, 2.95, -1.4, 0.5), sh, 0.25), box((1.4, 0.8, 0.5), V(O, 0, 1.5, 0.25), sh, 0.15)]
    W['dust'] = [sphere(0.012, (0, 0, 0), M('#fff6e0', 0.5, emit=1.5), 6) for _ in range(30)]

def build_attic():
    c = SETS['attic']; use(c); O = ATTIC
    box((6.4, 8.4, 0.1), V(O, 0, 0, -0.05), M('#6a5444', 0.7), 0)
    for k in range(13): box((6.3, 0.01, 0.005), V(O, 0, -4 + k * 0.66, 0.002), M('#4e3d31', 0.8), 0)
    rm = M('#7a6350', 0.85)
    for s in (-1, 1):
        box((4.5, 8.4, 0.12), V(O, s * 1.5, 0, 1.6), rm, 0, rot=(0, s * 0.817, 0))
        for k in range(7): box((4.4, 0.12, 0.1), V(O, s * 1.45, -3.6 + k * 1.2, 1.55), M('#5c4838', 0.8), 0.01, rot=(0, s * 0.817, 0))
    tri_prism(6.2, 3.25, 0.15, V(O, 0, 4.1, 0), M('#806a55', 0.85), c, 'hastial_n'); tri_prism(6.2, 3.25, 0.15, V(O, 0, -4.1, 0), M('#806a55', 0.85), c, 'hastial_s')
    cyl(0.42, 0.18, V(O, 0, 4.06, 1.9), M('#e8eef5', 0.2, emit=2.2), rot=(PI / 2, 0, 0), seg=28)
    torus(0.42, 0.05, V(O, 0, 4.0, 1.9), M('#5c4838'), rot=(PI / 2, 0, 0))
    spot = spot_light(V(O, 0, 3.8, 1.9), V(O, 0.4, 0.2, 0), '#fff0d8', 650, 0.8, c); spot.data.spot_blend = 0.8
    cyl(0.005, 0.5, V(O, 0, 0, 2.8), M('#222222'), seg=6); sphere(0.06, V(O, 0, 0, 2.52), M('#ffe2b0', 0.3, emit=5), 12)
    point_light(V(O, 0, 0, 2.4), '#ffcf96', 70, 0.1, c)
    area_light(V(O, 0, -1.0, 2.6), V(O, 0, 0, 0), 2.0, '#c8b8a0', 40, c)
    cb = M('#a9875e', 0.85); rr = random.Random(9)
    for x, y, n in ((-2.0, 2.4, 3), (-2.2, 0.8, 2), (2.1, 2.6, 2), (2.0, -1.5, 3), (-1.8, -2.4, 2)):
        for k in range(n):
            s = 0.45 + rr.random() * 0.2; box((s, s, s * 0.8), V(O, x + rr.uniform(-0.1, 0.1), y + rr.uniform(-0.1, 0.1), s * 0.4 + k * s * 0.8), cb, 0.02, rot=(0, 0, rr.uniform(-0.2, 0.2)))
    box((1.0, 0.55, 0.55), V(O, 1.9, 0.6, 0.28), M('#5b3f30', 0.6), 0.04); box((1.02, 0.57, 0.06), V(O, 1.9, 0.6, 0.5), M('#3a2a20'), 0.01)
    box((1.0, 0.8, 1.2), V(O, -1.9, -0.8, 0.6), M('#ddd8cc', 0.9), 0.25)
    # caja de fotos con tapa
    O2 = Vector(V(O, 0.4, 0.95, 0))
    pb = M('#b38f62', 0.85)
    box((0.6, 0.45, 0.02), (O2.x, O2.y, 0.01), pb, 0)
    for sx, sy, w, d in ((0, -0.22, 0.6, 0.02), (0, 0.22, 0.6, 0.02), (-0.3, 0, 0.02, 0.45), (0.3, 0, 0.02, 0.45)): box((w, d, 0.32), (O2.x + sx, O2.y + sy, 0.16), pb, 0)
    W['lid'] = lid = empty('tapa', (O2.x, O2.y + 0.23, 0.32)); box((0.62, 0.47, 0.03), (0, -0.235, 0.015), M('#a07e55', 0.85), 0.005, lid)
    for k in range(6): box((0.28, 0.2, 0.005), (O2.x + rr.uniform(-0.12, 0.12), O2.y + rr.uniform(-0.08, 0.08), 0.12 + k * 0.025), M('#efeae0', 0.7), 0, rot=(0, 0, rr.uniform(-0.3, 0.3)))
    W['box_pos'] = O2
    # fotos (en la mano y en el piso)
    for pth in (PHOTO_A, PHOTO_B):
        if not os.path.exists(pth):
            im = bpy.data.images.new('tmp', 8, 6); im.filepath_raw = pth; im.file_format = 'PNG'; im.save()
    pa, pbm = img_mat(PHOTO_A, alpha=False, name='foto_a'), img_mat(PHOTO_B, alpha=False, name='foto_b')
    W['photo_hand'] = ph = empty('foto_mano', (0, 0, -500))
    box((0.31, 0.004, 0.25), (0, 0.003, 0), M('#f2efe8', 0.7), 0, ph); plane(0.28, 0.21, (0, -0.0015, 0.008), pbm, ph)
    W['floor_photos'] = []
    for k, (x, y, a, m) in enumerate(((-0.95, 0.15, 0.1, pa), (-0.58, 0.42, -0.15, pbm), (-0.82, 0.65, 0.25, pa), (-0.45, 0.05, 0.05, pbm), (-1.15, 0.42, -0.2, pa))):
        g = empty('foto_piso', V(O, x, y - 0.1, 0.012)); g.rotation_euler = (-PI / 2, 0, a)
        box((0.31, 0.004, 0.25), (0, 0.003, 0), M('#f2efe8', 0.7), 0, g); plane(0.28, 0.21, (0, -0.0015, 0.008), m, g)
        W['floor_photos'].append(g)
    W['adust'] = [sphere(0.01, (0, 0, 0), M('#fff6e0', 0.5, emit=1.2), 6) for _ in range(30)]

def crib(x, y, c, name):
    g = empty(name, (x, y, 0), c=c); wd = M('#c7a57a', 0.6)
    box((1.3, 0.72, 0.14), (0, 0, 0.5), M('#efece4', 0.85), 0.04, g)
    for sy in (-0.38, 0.38):
        box((1.42, 0.06, 0.06), (0, sy, 1.0), wd, 0.01, g); box((1.42, 0.06, 0.06), (0, sy, 0.42), wd, 0.01, g)
        for k in range(11): cyl(0.015, 0.58, (-0.65 + k * 0.13, sy, 0.71), wd, parent=g, seg=8)
    for sx in (-0.71, 0.71):
        box((0.06, 0.82, 0.6), (sx, 0, 0.72), wd, 0.01, g)
        for sy in (-0.38, 0.38): cyl(0.035, 1.1, (sx, sy, 0.55), wd, parent=g, seg=10)
    return g

def build_nurs():
    c = SETS['nurs']; use(c); O = NURS
    room(O.x - 3, O.x + 3, O.y - 3, O.y + 3, 2.8, stripes_mat('#d6cba8', '#cbbf98', 10, 'X', 'tapiz_b'), M('#8a6a50', 0.6), c)
    crib(O.x - 0.85, O.y + 1.7, c, 'cuna1'); crib(O.x + 0.85, O.y + 1.7, c, 'cuna2')
    rugm = cyl(1, 0.02, V(O, 0, 0.3, 0.01), M('#b7a7c4', 0.95), seg=40); rugm.scale = (1.4, 1.0, 1)
    mob = W['mobile'] = empty('movil', V(O, -0.85, 1.7, 1.75))
    cyl(0.005, 0.5, (0, 0, 0.25), M('#dddddd'), parent=mob, seg=6); cyl(0.22, 0.01, (0, 0, 0), M('#c7a57a'), parent=mob, seg=20)
    for k, col in enumerate(('#d9a3a3', '#a3c1d9', '#d9cfa3', '#b4d9a3')):
        a = k * PI / 2; sphere(0.06, (math.cos(a) * 0.22, math.sin(a) * 0.22, -0.18), M(col, 0.6), 12, mob)
    tb = empty('oso', V(O, 2.2, 2.4, 0.0))
    sphere(0.22, (0, 0, 0.22), M('#a07850', 0.9), 16, tb); sphere(0.15, (0, 0, 0.52), M('#a07850', 0.9), 16, tb)
    for sx in (-0.1, 0.1): sphere(0.05, (sx, 0, 0.64), M('#a07850', 0.9), 10, tb)
    box((1.0, 0.45, 0.9), V(O, -2.4, 2.5, 0.45), M('#efe9dc', 0.7), 0.03)
    box((0.06, 1.6, 1.3), V(O, -2.97, 0.0, 1.6), M('#f0ead8', 0.2, emit=1.6, ecolor='#fff1d6'), 0)
    W['nurs_win'] = area_light(V(O, -2.7, 0.0, 1.7), V(O, 0.5, 1.6, 0.6), 1.6, '#fff0d8', 260, c)
    W['nurs_ceil'] = area_light(V(O, 0, 0.5, 2.7), V(O, 0, 0.5, 0), 2.5, '#fff6e8', 90, c)
    sh = W['sheet'] = empty('sabana', V(O, 0.85, 1.7, 0))
    shm = M('#efede6', 0.95)
    box((1.6, 0.95, 0.16), (0, 0, 1.06), shm, 0.07, sh)
    for k in range(4): sphere(0.3, (-0.55 + k * 0.37, 0.02 * (k % 2), 1.1), shm, 16, sh, scale=(1.0, 1.35, 0.18))
    rs = random.Random(3)
    for sy in (-1, 1):
        for k in range(6):
            L = 0.5 + rs.random() * 0.14; box((0.28, 0.035, L), (-0.68 + k * 0.272, sy * (0.47 + L * 0.06), 1.04 - L / 2), shm, 0.015, sh, rot=(sy * 0.12, 0, rs.uniform(-0.04, 0.04)))
    for sx in (-1, 1):
        for k in range(3):
            L = 0.5 + rs.random() * 0.14; box((0.035, 0.33, L), (sx * (0.79 + L * 0.06), -0.32 + k * 0.32, 1.04 - L / 2), shm, 0.015, sh, rot=(0, -sx * 0.12, 0))

def build_off():
    c = SETS['off']; use(c); O = OFF
    room(O.x - 6, O.x + 6, O.y - 5, O.y + 5, 3.0, M('#c6c9ce', 0.85), M('#5b626e', 0.95), c, skip=('N',))
    box((12, 0.06, 3.0), V(O, 0, 5.05, 1.5), M('#a9bccc', 0.05, alpha=0.18), 0)
    for k in range(7): box((0.1, 0.12, 3.0), V(O, -6 + k * 2, 5.05, 1.5), M('#3c4048', 0.4), 0)
    box((12, 0.14, 0.12), V(O, 0, 5.05, 0.05), M('#3c4048', 0.4), 0)
    W['citywin'] = M('#2c3036', 0.4, emit=0.0, ecolor='#ffd59a', unique=True)
    rr = random.Random(11)
    for k in range(9):
        x = -16 + k * 4.2 + rr.uniform(-0.5, 0.5); h = rr.uniform(8, 22); y = 14 + rr.uniform(0, 8)
        box((3.4, 3.4, h), V(O, x, y, h / 2 - 2), M(rr.choice(['#7d8590', '#8a8d93', '#6f7781']), 0.8), 0)
        for fz in range(int(h / 1.4)):
            for fx in (-1.0, 0, 1.0):
                if rr.random() < 0.55: box((0.5, 0.05, 0.6), V(O, x + fx, y - 1.72, fz * 1.4 - 1.2), W['citywin'], 0)
    box((80, 30, 0.1), V(O, 0, 25, -2.0), M('#55595f', 0.9), 0)
    W['desks'] = []
    for dx in (-3.2, 0, 3.2):
        for dy in (0, -2.6):
            x, y = O.x + dx, O.y + dy
            box((1.6, 0.8, 0.05), (x, y, 0.74), M('#d7d6d2', 0.5), 0.01)
            for sx in (-0.75, 0.75): box((0.05, 0.75, 0.72), (x + sx, y, 0.36), M('#8a8d93', 0.4), 0.01)
            box((1.7, 0.05, 0.5), (x, y + 0.42, 1.0), M('#7c8592', 0.85), 0.02)
            box((0.62, 0.05, 0.38), (x, y + 0.25, 1.06), M('#202226', 0.4), 0.01); cyl(0.02, 0.2, (x, y + 0.27, 0.86), M('#202226'), seg=8)
            box((0.56, 0.01, 0.32), (x, y + 0.222, 1.06), M('#8fb0d0', 0.3, emit=1.2, ecolor='#9cbad8'), 0)
            box((0.45, 0.15, 0.02), (x, y - 0.05, 0.775), M('#2c2e33', 0.5), 0.005)
            if (dx, dy) != (0, 0):
                box((0.55, 0.55, 0.06), (x, y - 0.65, 0.48), M('#2f3440', 0.7), 0.03); box((0.55, 0.06, 0.55), (x, y - 0.93, 0.8), M('#2f3440', 0.7), 0.03)
            W['desks'].append((x, y))
    box((0.55, 0.55, 0.06), V(O, 0, -0.65, 0.48), M('#2f3440', 0.7), 0.03); box((0.55, 0.06, 0.55), V(O, 0, -0.93, 0.8), M('#2f3440', 0.7), 0.03)
    lm = empty('lamp_of', V(O, 0.6, 0.15, 0.765))
    cyl(0.08, 0.02, (0, 0, 0.01), M('#2d2f33', 0.4), parent=lm, seg=14); cyl(0.012, 0.4, (0, 0, 0.2), M('#2d2f33'), parent=lm, seg=8)
    cyl(0.11, 0.12, (0, -0.05, 0.4), M('#2d2f33', 0.4), r2=0.04, parent=lm, seg=14)
    W['off_lampbulb'] = M('#ffe2b0', 0.3, emit=0.0, unique=True); sphere(0.03, (0, -0.05, 0.35), W['off_lampbulb'], 10, lm)
    W['off_lamp'] = point_light(V(O, 0.55, 0.0, 1.05), '#ffcf96', 0, 0.12, c)
    W['off_night'] = area_light(V(O, 0, 3.5, 2.6), V(O, 0, -1, 0.5), 6.0, '#7f95c0', 0, c)
    for x in (-6.0, 6.0): box((0.6, 0.6, 1.1), V(O, x * 0.9, 3.8, 0.55), M('#6c7a5a', 0.8), 0.05); ico(0.5, V(O, x * 0.9, 3.8, 1.4), M('#5c7a4a', 0.8), 2, smooth=True)
    W['ceil_panels'] = M('#f4f6f8', 0.5, emit=0.0, ecolor='#f2f5fa', unique=True)
    W['ceil_l'] = []
    for x in (-3.2, 0, 3.2):
        for y in (1.3, -1.6):
            box((1.2, 0.6, 0.02), V(O, x, y, 2.98), W['ceil_panels'], 0)
            W['ceil_l'].append(area_light(V(O, x, y, 2.9), V(O, x, y, 0), 1.2, '#f2f5fa', 0, c))
    W['fphone'] = box((0.07, 0.15, 0.01), (0, 0, -500), M('#1d1f24', 0.3), 0.004)

# ---------------------------------------------------------------- reparto
def build_cast():
    def add(ch, key, obj): ch.extras[key] = obj; return obj
    C['prota'] = R6('prota', 1.8, '#e9c3a5', '#4c6a8a', '#3a3d45', '#2a2a2e', 'short', '#3b2a1e')
    C['gemelo'] = R6('gemelo', 1.8, '#e9c3a5', '#4c6a8a', '#3a3d45', '#2a2a2e', 'short', '#3b2a1e')
    C['esposa'] = R6('esposa', 1.68, '#efcfb4', '#9b5d63', '#3e3a48', '#2a2a2e', 'long', '#3a261b')
    C['papa'] = R6('papa', 1.8, '#e3bd9c', '#a9bccb', '#a9bccb', '#2a2a2e', 'gray', '#c9c9cc')
    C['mama'] = R6('mama', 1.65, '#efcfb4', '#7e9474', '#4a4e5a', '#2a2a2e', 'bun', '#4a3324')
    C['nino'] = R6('nino', 1.15, '#e9c3a5', '#4c6a8a', '#3a3d45', '#2a2a2e', 'short', '#3b2a1e')
    C['bebe1'] = R6('bebe1', 0.8, '#ecc8aa', '#d6e2ec', '#d6e2ec', '#d6e2ec', None)
    C['bebe2'] = R6('bebe2', 0.8, '#ecc8aa', '#d6e2ec', '#d6e2ec', '#d6e2ec', None)
    C['jefe'] = R6('jefe', 1.88, '#c99a74', '#e9e9e6', '#33363d', '#1e1e22', 'short', '#1d1d1f')
    C['co1'] = R6('co1', 1.7, '#d7a989', '#8a6f9e', '#3b3f46', '#2a2a2e', 'long', '#6b4a2b')
    C['co2'] = R6('co2', 1.78, '#b07f5c', '#6e8f7d', '#2f3238', '#2a2a2e', 'curly', '#1f1a16')
    C['co3'] = R6('co3', 1.74, '#efcfb4', '#b9875a', '#3b3f46', '#2a2a2e', 'spiky', '#2b2b2b')
    p, g, e = C['prota'], C['gemelo'], C['esposa']
    for ch in (p, e):
        use(ch.c); cb = empty('caja', (0, 0, 0), ch.body)
        box((2.4, 1.7, 1.5), (0, -1.75, 2.7), M('#a9875e', 0.85), 0.05, cb); box((2.42, 0.1, 0.1), (0, -1.75, 3.46), M('#c9b28a', 0.8), 0, cb); add(ch, 'cbox', cb)
        ph = empty('cel', (0, 0, 0), ch.neck); box((0.14, 0.28, 0.5), (-0.74, -0.12, 0.62), M('#1d1f24', 0.3), 0.05, ph); add(ch, 'phone', ph)
    use(p.c)
    suit = empty('traje', (0, 0, 0), p.body)
    box((2.08, 1.08, 2.04), (0, 0, 3.0), M('#2b2d33', 0.6), 0.1, suit); box((0.5, 0.05, 1.1), (0, -0.55, 3.4), M('#f2f0ea', 0.5), 0.02, suit)
    box((0.22, 0.06, 0.9), (0, -0.58, 3.4), M('#6b2f3a', 0.5), 0.02, suit); add(p, 'suit', suit)
    for k, j in enumerate((p.sh_r, p.sh_l)): add(p, 'suitarm%d' % k, box((1.06, 1.06, 2.0), (0, 0, -0.95), M('#2b2d33', 0.6), 0.1, j))
    broom = empty('escoba', (0, 0, 0), p.hand_r)
    cyl(0.07, 4.2, (0, -0.2, -0.6), M('#a07850', 0.6), parent=broom, seg=10); box((0.9, 0.3, 0.7), (0, -0.2, -2.8), M('#c9a85a', 0.9), 0.05, broom); add(p, 'broom', broom)
    use(e.c)
    dress = empty('vestido', (0, 0, 0), e.body)
    cyl(1.45, 2.2, (0, 0, 1.1), M('#f3f0e9', 0.6), r2=0.95, parent=dress, seg=32); box((2.06, 1.06, 2.02), (0, 0, 3.0), M('#f3f0e9', 0.6), 0.1, dress)
    add(e, 'dress', dress)
    veil = empty('velo', (0, 0, 0), e.neck); box((1.5, 0.08, 1.9), (0, 0.72, 0.5), M('#ffffff', 0.4, alpha=0.55), 0.04, veil); torus(0.55, 0.06, (0, 0.05, 1.35), M('#e9e4da'), veil); add(e, 'veil', veil)
    bq = empty('ramo', (0, 0, 0), e.hand_l)
    for k in range(6): sphere(0.2, (math.cos(k) * 0.18, -0.2 + math.sin(k) * 0.18, -0.1), M(['#e8c9cf', '#f4f1ea', '#d9aab4'][k % 3], 0.6), 10, bq)
    add(e, 'bouquet', bq)
    duster = empty('plumero', (0, 0, 0), e.hand_r); cyl(0.06, 1.2, (0, -0.15, -0.3), M('#5b4232'), parent=duster, seg=8)
    sphere(0.38, (0, -0.15, -1.05), M('#8a7a8f', 0.95), 12, duster, scale=(1, 1, 1.4)); add(e, 'duster', duster)
    use(g.c)
    cap = empty('gorra', (0, 0, 0), g.neck)
    box((1.42, 1.38, 0.45), (0, 0.0, 1.32), M('#2a2d33', 0.6), 0.2, cap); box((1.05, 0.75, 0.08), (0, -0.95, 1.12), M('#2a2d33', 0.6), 0.04, cap); add(g, 'cap', cap)
    sh = empty('lentes', (0, 0, 0), g.neck)
    for sx in (-0.29, 0.29): box((0.48, 0.06, 0.3), (sx, -0.7, 0.72), M('#0b0b0e', 0.1), 0.06, sh)
    box((1.3, 0.05, 0.06), (0, -0.7, 0.84), M('#0b0b0e', 0.1), 0.01, sh); add(g, 'shades', sh)
    jk = empty('chamarra', (0, 0, 0), g.body); box((2.1, 1.1, 2.05), (0, 0, 3.0), M('#34383f', 0.75), 0.1, jk); add(g, 'jacket', jk)
    for k, j in enumerate((g.sh_r, g.sh_l)): add(g, 'jarm%d' % k, box((1.06, 1.06, 1.9), (0, 0, -0.9), M('#34383f', 0.75), 0.1, j))
    j = C['jefe']; use(j.c); box((0.3, 0.06, 1.2), (0, -0.53, 3.2), M('#2d3e5c', 0.5), 0.03, j.body)
    pa = C['papa']; use(pa.c)

def chars(): return [C[k] for k in ('prota', 'gemelo', 'esposa', 'papa', 'mama', 'nino', 'bebe1', 'bebe2', 'jefe', 'co1', 'co2', 'co3')]

# ---------------------------------------------------------------- estado por fotograma
def reset_frame():
    for ch in chars(): ch.reset()
    return dict(sets=[], sky=('#c9d3dc', '#8fa6bf', 0.9), sun=0.0, moon=0.0, ecg='beat', liv='night', tv=0.0, sheets=False, tbl=False, door=0.0,
                extnight=False, photo=None, floorphotos=False, lid=0.0, off='day', sheet_k=0.0, nurs_dim=1.0, petals=False, fphone=None, attic_dust=False, liv_dust=False)

def apply(P, T):
    for n, cl in SETS.items():
        h = n not in P['sets']
        if cl.hide_render != h: cl.hide_render = h; cl.hide_viewport = h
    hz, zn, st = P['sky']; set_sky(W, hz, zn, st)
    W['sun'].data.energy = P['sun']; W['moon'].data.energy = P['moon']
    # hospital: trazo del monitor
    for k, d in enumerate(W['ecg']):
        x = (k / 25.0) - 0.5
        ph = (T * 0.8 - (k / 25.0)) % 1.0
        z = 0.0
        if P['ecg'] == 'beat':
            q = ((T * 1.1 - k / 25.0 * 0.9) % 1.0)
            if 0.42 < q < 0.47: z = (q - 0.42) / 0.05 * 0.11
            elif 0.47 <= q < 0.52: z = 0.11 - (q - 0.47) / 0.05 * 0.18
            elif 0.52 <= q < 0.56: z = -0.07 + (q - 0.52) / 0.04 * 0.07
        d.location = (x * 0.48, -0.12, 1.45 + z)
    # sala
    m = P['liv']
    W['liv_ceil'].data.energy = {'day': 260, 'dusty': 0, 'night': 0}[m]
    W['liv_win_l'].data.energy = {'day': 220, 'dusty': 260, 'night': 0}[m]
    set_emit(W['livwin'], {'day': 1.2, 'dusty': 1.6, 'night': 0.08}[m])
    W['floor_l'].data.energy = 110 if m == 'night' else 0; set_emit(W['lshade'], 2.0 if m == 'night' else 0.0)
    W['hall_l'].data.energy = 70 if m == 'night' else (20 if m == 'day' else 0)
    W['liv_amb'].data.energy = 90 if m == 'night' else 0
    set_emit(W['tvm'], P['tv'] * 2.2); W['tv_l'].data.energy = P['tv'] * 260
    for s in W['sheets']: s.hide_render = not P['sheets']
    set_hidden(W['tbl'], not P['tbl'])
    for k, d in enumerate(W['dust']):
        if P['liv_dust']:
            ph = (T * 0.05 + k * 0.137) % 1
            d.location = V(LIV, 3.6 - ph * 3.0 + math.sin(k) * 0.3, 1.2 + math.cos(k * 1.7) * 0.6, 0.6 + ((k * 0.31) % 1) * 1.6 + math.sin(T + k) * 0.05)
        else: d.location = (0, 0, -500)
    # exterior
    W['door'].rotation_euler.z = P['door']
    set_emit(W['extwin'], 1.1 if P['extnight'] else 0.0); W['porch_l'].data.energy = 60 if P['extnight'] else 0
    W['ext_moonball'].hide_render = not P['extnight']
    # ático
    W['lid'].rotation_euler.x = -P['lid'] * 1.9
    if P['photo']: W['photo_hand'].location, W['photo_hand'].rotation_euler = P['photo']
    else: W['photo_hand'].location = (0, 0, -500)
    for g in W['floor_photos']: set_hidden(g, not P['floorphotos'])
    for k, d in enumerate(W['adust']):
        if P['attic_dust']:
            ph = (T * 0.04 + k * 0.173) % 1
            d.location = V(ATTIC, math.sin(k * 2.1) * 0.6 + 0.2, 3.4 - ph * 3.6, 0.3 + ((k * 0.37) % 1) * 1.8 + math.sin(T * 0.7 + k) * 0.05)
        else: d.location = (0, 0, -500)
    # cuarto de bebés
    k = P['sheet_k']; sh = W['sheet']
    sh.location = V(NURS, 0.85 + ease_in(k) * 1.6, 1.7 - ease_in(k) * 0.6, -ease_in(k) * 0.7)
    sh.rotation_euler = (0, ease_in(k) * 0.9, 0)
    sh.scale = (1, 1, 1 + 0.025 * math.sin(T * 2.4) * (1 - k))
    W['mobile'].rotation_euler.z = T * 0.35
    W['nurs_win'].data.energy = 260 * P['nurs_dim']; W['nurs_ceil'].data.energy = 90 * P['nurs_dim']
    # oficina
    day = P['off'] == 'day'
    set_emit(W['ceil_panels'], 3.0 if day else 0.0)
    for l in W['ceil_l']: l.data.energy = 110 if day else 0
    set_emit(W['citywin'], 0.0 if day else 2.2)
    W['off_lamp'].data.energy = 0 if day else 200; W['off_night'].data.energy = 0 if day else 160; set_emit(W['off_lampbulb'], 0.0 if day else 6.0)
    W['fphone'].location = P['fphone'] if P['fphone'] else (0, 0, -500)
    # boda: pétalos
    for i, pt in enumerate(W['petals']):
        if P['petals']:
            ph = (T * 0.22 + i * 0.0331) % 1
            pt.location = V(WED, math.sin(i * 2.3) * 2.0 + math.sin(T * 1.3 + i) * 0.15, 0.9 + math.cos(i * 1.7) * 1.2, 3.4 - ph * 3.4)
            pt.rotation_euler = (T * 2 + i, T + i, 0)
        else: pt.location = (0, 0, -500)
    for ch in chars(): ch.apply(T)

# ---------------------------------------------------------------- ayudas
def CM(p0, l0, p1, l1, fov=40, e=ease, dof=None, fov1=None):
    return dict(p0=p0, l0=l0, p1=p1, l1=l1, fov=fov, fov1=fov1 or fov, e=e, dof=dof)
def dyn(fn): return dict(dyn=fn)
def hd(n): return C[n].head_world()
def sitz(ch, seat): return seat - 1.5 * ch.f
def walk(ch, a, b, u, t, speed=1.0):
    x = lerp(a[0], b[0], u); y = lerp(a[1], b[1], u)
    ch.place(x, y, 0, face=(b[0] + (b[0] - a[0]) * 10, b[1] + (b[1] - a[1]) * 10)); ch.pose('walk', t * speed); return ch
def phone_ear(ch): ch.on.add('phone'); ch.arms(-2.75, ch.sh_l.rotation_euler.x); ch.spread(-0.45, 0)
SKY_DAY = ('#d3dbe2', '#93a9c0', 0.95); SKY_GRAY = ('#c3c9cf', '#9aa4b0', 0.85); SKY_NIGHT = ('#1d2536', '#0a0e18', 0.5); SKY_IN = ('#3a3a40', '#2a2a30', 0.25)

# ---- hospital
def hosp(P, beat=True):
    P['sets'] = ['hosp']; P['sky'] = SKY_IN; P['ecg'] = 'beat' if beat else 'flat'
    d = C['papa']; d.lie(HOSP.x, HOSP.y + 1.6 - 1.05, 0.62, 0); d.expr = 'sad'; return d
def son_bedside(lean=0.15):
    s = C['prota']; s.place(HOSP.x - 1.05, HOSP.y + 1.25, face=(HOSP.x + 10, HOSP.y + 1.25)); s.root.rotation_euler.x = lean; s.look(0.35, 0); s.expr = 'sad'; return s
def sh00(P, u, t, T):
    d = hosp(P); d.look(0, 0); son_bedside(0.1)
def sh01(P, u, t, T):
    d = hosp(P); d.look(0, -0.7 * ease(seg(u, 0.1, 0.6))); s = son_bedside(lerp(0.1, 0.3, ease(u)))
def sh02(P, u, t, T):
    d = hosp(P); d.look(0, -0.35); s = son_bedside(lerp(0.3, 0.5, ease(u))); s.look(0.45, 0.25)
def sh03(P, u, t, T):
    k = seg(t, 0.0, 0.3); drop = seg(t, 0.62, 0.85)
    d = hosp(P, beat=t < 0.7); d.look(0, -0.7)
    d.arms(lerp(0, -1.35, ease(k)) * (1 - ease_in(drop)), 0)
    d.expr = 'sad' if t < 0.7 else 'sleepy'
    son_bedside(0.2)
def sh34(P, u, t, T):   # recuerdo: el papá levanta la mano
    d = hosp(P); d.look(0, -0.7); d.arms(-1.35 * ease(seg(u, 0.0, 0.3)), 0); P['sky'] = SKY_IN
    son_bedside(0.2)

# ---- estudio
def study(P):
    P['sets'] = ['study']; P['sky'] = SKY_IN
    s = C['prota']; s.place(STUDY.x, STUDY.y + 1.55, sitz(s, 0.5), face=(STUDY.x, STUDY.y + 10)); s.pose('sit'); return s
def sh04(P, u, t, T):
    s = study(P); s.arms(-1.35 + math.sin(T * 2) * 0.03, -1.35); s.look(-0.25, 0.1 * math.sin(T * 0.8)); s.expr = 'neutral'
def sh05(P, u, t, T):
    s = study(P); s.arms(-2.75, -1.3); s.spread(-0.4, 0); s.look(-0.2 + 0.05 * math.sin(T * 3), 0.15); s.expr = 'neutral'
def sh06(P, u, t, T):
    s = study(P); s.root.rotation_euler.x = -0.12 * ease(u); s.arms(-0.15, -0.15); s.look(lerp(-0.1, 0.3, ease(u)), 0); s.expr = 'sad'

# ---- boda
def sh07(P, u, t, T):
    P['sets'] = ['wed']; P['sky'] = SKY_DAY; P['sun'] = 2.6; P['petals'] = True
    s, e = C['prota'], C['esposa']
    s.place(WED.x - 0.42, WED.y + 0.75, face=(WED.x - 0.42, WED.y - 10)); s.on |= {'suit', 'suitarm0', 'suitarm1'}; s.expr = 'smile'; s.arms(0, -0.35); s.look(0, -0.25 * ease(seg(u, 0.3, 0.6)))
    e.place(WED.x + 0.42, WED.y + 0.75, face=(WED.x + 0.42, WED.y - 10)); e.on |= {'dress', 'veil', 'bouquet'}; e.expr = 'smile'; e.arms(-0.35, -1.0); e.look(0, 0.25 * ease(seg(u, 0.3, 0.6)))
    for i, k in enumerate(('co1', 'co2', 'co3', 'mama', 'jefe')):
        ch = C[k]; x, y = W['wed_chairs'][[0, 3, 7, 10, 13][i]]
        ch.place(x, y + 0.05, sitz(ch, 0.48), face=(x, y + 10)); ch.pose('sit'); ch.expr = 'smile'
        if u > 0.5: ch.pose('clap', T + i)

# ---- exterior
def sh08(P, u, t, T):
    P['sets'] = ['ext']; P['sky'] = SKY_GRAY; P['sun'] = 1.6
    s, e = C['prota'], C['esposa']
    walk(s, (-0.45, -7.5), (-0.45, -3.2), u, t); s.on.add('cbox'); s.arms(-1.15, -1.15); s.expr = 'neutral'
    walk(e, (0.5, -8.3), (0.5, -4.0), u, t + 0.3); e.on.add('cbox'); e.arms(-1.15, -1.15); e.expr = 'smile'
def sh09(P, u, t, T):
    P['sets'] = ['ext']; P['sky'] = SKY_GRAY; P['sun'] = 1.6
    s = C['prota']; s.place(-0.45, 3.0, 0.3, face=(-0.2, 10)); s.expr = 'sad'
    s.arms(-1.25 * ease(seg(u, 0.15, 0.4)) * (1 - 0.6 * ease(seg(u, 0.7, 0.95))), 0)
    P['door'] = 1.5 * ease(seg(u, 0.35, 0.95))
    e = C['esposa']; e.place(1.4, 1.6, 0.0, face=(0.2, 3.5)); e.on.add('cbox'); e.arms(-1.15, -1.15); e.expr = 'neutral'
def sh10(P, u, t, T):
    P['sets'] = ['liv']; P['sky'] = SKY_GRAY; P['liv'] = 'dusty'; P['sheets'] = True; P['liv_dust'] = True
    s = C['prota']; walk(s, (LIV.x + 3.0, LIV.y - 3.6), (LIV.x + 2.0, LIV.y - 1.6), ease_out(u), t, 0.8); s.look(-0.1, 0.5 * math.sin(t * 1.2)); s.expr = 'sad'
def sh36(P, u, t, T):
    P['sets'] = ['ext']; P['sky'] = SKY_NIGHT; P['moon'] = 0.55; P['extnight'] = True

# ---- ático
def attic(P):
    P['sets'] = ['attic']; P['sky'] = SKY_IN; P['attic_dust'] = True
def wife_kneel():
    e = C['esposa']; bp = W['box_pos']; e.place(bp.x, bp.y - 0.62, 0, face=(bp.x, bp.y + 10)); e.pose('kneel'); return e
def photo_in_front(ch, dist=0.62, dz=-0.08, tilt=0.3):
    h = ch.head_world(); f = ch.fwd()
    pos = h + f * dist + Vector((0, 0, dz)); yaw = ch.yaw
    return (pos, (tilt, 0, yaw + PI))
def sh11(P, u, t, T):
    attic(P); s, e = C['prota'], C['esposa']
    s.place(ATTIC.x - 0.45, ATTIC.y - 0.5, face=(ATTIC.x - 0.2, ATTIC.y + 10)); s.on.add('broom'); s.arms(-0.75 + math.sin(T * 5) * 0.25, -0.6 + math.sin(T * 5) * 0.2); s.look(0.35, 0); s.expr = 'neutral'
    e.place(ATTIC.x + 0.85, ATTIC.y + 1.25, face=(ATTIC.x + 1.6, ATTIC.y + 2.6)); e.on.add('duster'); e.arms(-1.6 + math.sin(T * 7) * 0.35, 0); e.expr = 'neutral'
def sh12(P, u, t, T):
    attic(P); e = wife_kneel(); e.expr = 'neutral'
    P['lid'] = ease(seg(u, 0.0, 0.35))
    r = seg(u, 0.35, 0.75); e.arms(lerp(-0.6, -1.15, ease(r)), -0.5); e.look(lerp(0.45, 0.2, ease(seg(u, 0.6, 1))), 0)
    if u > 0.7: P['photo'] = photo_in_front(e, lerp(0.35, 0.42, ease(seg(u, 0.7, 1))), lerp(-0.35, -0.12, ease(seg(u, 0.7, 1))))
    s = C['prota']; s.place(ATTIC.x - 0.9, ATTIC.y - 0.6, face=(ATTIC.x + 0.4, ATTIC.y + 0.9)); s.on.add('broom'); s.arms(-0.5, -0.4); s.expr = 'neutral'
def sh13(P, u, t, T):
    attic(P); P['lid'] = 1; e = wife_kneel(); e.arms(-1.15, -1.15); e.look(0.2, 0); e.expr = 'neutral'
    P['photo'] = photo_in_front(e)
def sh14(P, u, t, T):
    attic(P); P['lid'] = 1; e = wife_kneel(); e.arms(-1.15, -1.15); e.look(0.2, 0, 0.2 * ease(seg(u, 0.1, 0.5))); e.expr = 'neutral'
    P['photo'] = photo_in_front(e)
    s = C['prota']; bp = W['box_pos']; s.place(bp.x - 0.75, bp.y - 0.95, 0, face=(bp.x - 0.1, bp.y - 0.2)); s.pose('kneel'); s.look(0.25, 0, -0.15 * ease(seg(u, 0.2, 0.6))); s.expr = 'neutral'
def sh15(P, u, t, T):
    attic(P); P['lid'] = 1; P['floorphotos'] = True
    e = wife_kneel(); e.expr = 'scared'; e.look(0.5, 0)
def sh19(P, u, t, T):
    attic(P); P['lid'] = 1 - ease(seg(u, 0.4, 0.85))
    s = C['prota']; bp = W['box_pos']; s.place(bp.x - 0.1, bp.y - 0.85, 0, face=(bp.x - 0.1, bp.y + 10))
    sh = ease(seg(u, 0.0, 0.35)) * (1 - ease(seg(u, 0.4, 0.6)))
    s.pose('shrug', 0, sh); s.expr = 'neutral' if u < 0.4 else 'smile'
    if u > 0.4: s.arms(lerp(-0.4, -0.9, ease(seg(u, 0.4, 0.7))), lerp(-0.4, -0.9, ease(seg(u, 0.4, 0.7)))); s.look(0.35, 0)
    e = C['esposa']; e.place(bp.x + 0.75, bp.y - 0.7, 0, face=(bp.x - 0.2, bp.y - 0.6)); e.expr = 'neutral'; e.look(0, 0, 0.15)

# ---- cuarto de bebés
def nurs(P, dim=1.0, sheet=0.0):
    P['sets'] = ['nurs']; P['sky'] = SKY_IN; P['nurs_dim'] = dim; P['sheet_k'] = sheet
    b1, b2 = C['bebe1'], C['bebe2']
    b1.lie(NURS.x - 0.85 + 0.4, NURS.y + 1.7, 0.575, PI / 2); b1.expr = 'sleepy'
    b2.lie(NURS.x + 0.85 + 0.4, NURS.y + 1.7, 0.575, PI / 2); b2.expr = 'neutral'; b2.no_blink = True
    return b1, b2
def sh16(P, u, t, T): nurs(P)
def sh17(P, u, t, T): nurs(P)
def sh32(P, u, t, T): nurs(P, 0.55)
def sh33(P, u, t, T):
    b1, b2 = nurs(P, 0.55, seg(u, 0.05, 0.6)); b2.look(0, 0.35 * ease(seg(u, 0.55, 0.9)))

# ---- recuerdo con mamá
def sh18(P, u, t, T):
    P['sets'] = ['liv']; P['sky'] = SKY_DAY; P['liv'] = 'day'
    m, n = C['mama'], C['nino']
    m.place(LIV.x - 0.4, LIV.y + 2.0, face=(LIV.x + 0.5, LIV.y + 2.0)); m.expr = 'smile'; m.arms(-1.0 + 0.05 * math.sin(T * 2), 0); m.look(0.35, 0)
    n.place(LIV.x + 0.25, LIV.y + 2.0, face=(LIV.x - 0.6, LIV.y + 2.0)); n.expr = 'smile'; n.look(-0.35, 0); n.arms(0, -0.2)

# ---- oficina
def office(P, night=False):
    P['sets'] = ['off']; P['off'] = 'night' if night else 'day'
    P['sky'] = SKY_NIGHT if night else SKY_DAY; P['sun'] = 0 if night else 2.2; P['moon'] = 0.3 if night else 0
def son_desk(typing=True):
    s = C['prota']; s.place(OFF.x, OFF.y - 0.65, sitz(s, 0.51), face=(OFF.x, OFF.y + 10)); s.pose('sit')
    if typing: s.arms(-1.3, -1.3)
    return s
def twin_office(g): g.on |= {'cap', 'shades', 'jacket', 'jarm0', 'jarm1'}; g.expr = 'neutral'; g.no_blink = True
def sh20(P, u, t, T):
    office(P); s = son_desk(); s.arms(-1.3 + math.sin(T * 14) * 0.05, -1.3 - math.sin(T * 14) * 0.05); s.expr = 'neutral'
    s.look(0, lerp(0, -0.6, ease(seg(u, 0.5, 0.8))))
    j, g = C['jefe'], C['gemelo']
    k = ease_out(seg(u, 0.0, 0.85))
    walk(j, (OFF.x - 5.2, OFF.y + 1.3), (OFF.x - 1.1, OFF.y + 1.3), k, t); walk(g, (OFF.x - 6.2, OFF.y + 1.35), (OFF.x - 2.1, OFF.y + 1.35), k, t + 0.2)
    if k > 0.98: j.legs(0, 0); g.legs(0, 0); j.arms(0, 0); g.arms(0, 0)
    twin_office(g); j.expr = 'smile'
    for i, (key, d) in enumerate((('co1', 1), ('co2', 3), ('co3', 5))):
        ch = C[key]; x, y = W['desks'][d]; ch.place(x, y - 0.65, sitz(ch, 0.51), face=(x, y + 10)); ch.pose('sit'); ch.arms(-1.3 + math.sin(T * 12 + i) * 0.05, -1.3); ch.expr = 'neutral'
def sh21(P, u, t, T):
    office(P); s = son_desk(); s.arms(-1.0, -1.3); s.look(-0.1, -0.6); s.expr = 'neutral'
    j, g = C['jefe'], C['gemelo']
    j.place(OFF.x - 1.1, OFF.y + 1.3, face=(OFF.x, OFF.y - 0.6)); j.arms(0, -1.4 + 0.15 * math.sin(T * 4)); j.expr = 'smile'
    g.place(OFF.x - 0.15, OFF.y + 1.35, face=(OFF.x - 0.05, OFF.y - 0.6)); twin_office(g); g.look(0.1, 0)
def sh22(P, u, t, T):
    office(P); s, g = C['prota'], C['gemelo']
    s.place(OFF.x - 0.5, OFF.y + 1.25, face=(OFF.x - 0.5, OFF.y - 10)); s.expr = 'smile'; s.look(0, -0.3 * math.sin(T * 1.5))
    g.place(OFF.x + 0.5, OFF.y + 1.3, face=(OFF.x + 0.5, OFF.y - 10)); twin_office(g)
    for i, (key, x, y, fx) in enumerate((('co1', -1.0, 0.55, -0.4), ('co2', 1.0, 0.6, 0.4))):
        ch = C[key]; ch.place(OFF.x + x, OFF.y + y, face=(OFF.x + fx, OFF.y + 1.3)); ch.expr = 'smile'
        sw = math.sin(T * 3 + i * 1.3); ch.arms(-1.4 + 0.1 * sw, 0); ch.look(0, 0.25 * sw)
def sh23(P, u, t, T):
    office(P); g = C['gemelo']; g.place(OFF.x + 0.5, OFF.y + 1.3, face=(OFF.x + 0.5, OFF.y - 10)); twin_office(g); g.look(0.05, lerp(0, 0.5, ease(seg(u, 0.3, 0.9))))
def sh24(P, u, t, T):
    office(P); s, g = C['prota'], C['gemelo']
    s.place(OFF.x - 0.45, OFF.y + 1.05, face=(OFF.x + 0.5, OFF.y + 1.3)); s.expr = 'smile' if u < 0.55 else 'sad'
    if u < 0.55: s.arms(0, -PI * 0.85); s.spread(0, 0.25 + 0.25 * math.sin(T * 12))
    twin_office(g)
    if u < 0.3: g.place(OFF.x + 0.5, OFF.y + 1.3, face=(OFF.x - 0.6, OFF.y + 1.0))
    else: walk(g, (OFF.x + 0.5, OFF.y + 1.3), (OFF.x + 4.5, OFF.y + 1.4), seg(u, 0.3, 1.0), t)
def sh25(P, u, t, T):
    office(P, True); s = son_desk(); s.arms(-1.3 + math.sin(T * 14) * 0.05, -1.3 - math.sin(T * 14) * 0.05); s.expr = 'neutral'; s.look(0, 0)
def sh26(P, u, t, T):
    office(P, True); s = son_desk(); s.arms(0, -1.3); s.expr = 'smile'
    if u > 0.15: phone_ear(s)
    s.look(0, lerp(0, -0.3, ease(seg(u, 0.3, 0.7))))
def son_call_scared(P, T):
    office(P, True); s = son_desk(); phone_ear(s); s.arms(-2.75, -1.3); s.expr = 'scared'; s.no_blink = True; return s
def sh31(P, u, t, T): s = son_call_scared(P, T); s.look(0, 0)
def sh35(P, u, t, T): s = son_call_scared(P, T); s.look(-0.05, 0.12 * math.sin(T * 1.1))
def sh38(P, u, t, T):
    s = son_call_scared(P, T); k = seg(u, 0.2, 0.55)
    s.arms(lerp(-2.75, -0.3, ease(k)), -1.3); s.spread(lerp(-0.45, 0, k), 0)
    if k > 0.05: s.on.discard('phone')
    if k > 0.05:
        p0 = Vector(V(OFF, -0.25, -0.75, 1.55)); ft = max(0.0, t - 0.2 * 1.47)
        z = p0.z - 4.9 * ft * ft
        P['fphone'] = (p0.x, p0.y - ft * 0.2, max(0.01, z))

# ---- sala de noche
def liv_night(P, tv=1.0):
    P['sets'] = ['liv']; P['sky'] = SKY_NIGHT; P['liv'] = 'night'; P['tv'] = tv * (0.85 + 0.15 * math.sin(P.get('_T', 0) * 9))
def twin_sofa(x=-0.35):
    g = C['gemelo']; g.place(LIV.x + x, LIV.y + 0.15, sitz(g, 0.46), face=(LIV.x + x, LIV.y + 10)); g.pose('sit'); g.arms(-0.95, -0.95); g.no_blink = True; g.expr = 'neutral'; return g
def wife_hall(P):
    e = C['esposa']; e.place(LIV.x - 3.4, LIV.y + 2.1, face=(LIV.x - 2.0, LIV.y + 2.1)); phone_ear(e); return e
def sh27(P, u, t, T):
    P['_T'] = T; liv_night(P); P['tbl'] = True; e = wife_hall(P); e.expr = 'neutral'; e.look(0, 0, lerp(0, 0.28, ease(seg(u, 0.2, 0.7)))); twin_sofa()
def sh28(P, u, t, T):
    P['_T'] = T; liv_night(P); P['tbl'] = True; e = wife_hall(P); e.expr = 'neutral'; e.look(0.1, lerp(0, -0.9, ease(seg(u, 0.1, 0.6))), 0.2); twin_sofa()
def sh29(P, u, t, T):
    P['_T'] = T; liv_night(P); P['tbl'] = True; twin_sofa()
def sh30(P, u, t, T):
    P['_T'] = T; liv_night(P); P['tbl'] = True; twin_sofa()
def sh37(P, u, t, T):
    P['_T'] = T; liv_night(P); P['tbl'] = True; g = twin_sofa(-0.45)
    g.look(0, lerp(-0.5, 0.0, ease(seg(u, 0.35, 0.85))))
    e = C['esposa']; e.place(LIV.x + 0.5, LIV.y + 0.15, sitz(e, 0.46), face=(LIV.x + 0.5, LIV.y + 10)); e.pose('sit'); e.arms(-0.95, -0.95); e.expr = 'smile'; e.look(0, 0.35)
def sh39(P, u, t, T):
    P['_T'] = T; liv_night(P); P['tbl'] = True; g = twin_sofa(-0.45); g.look(0, 0)
    g.expr = 'neutral' if u < 0.35 else 'evil'
    e = C['esposa']; e.place(LIV.x + 0.5, LIV.y + 0.15, sitz(e, 0.46), face=(LIV.x + 0.5, LIV.y + 10)); e.pose('sit'); e.arms(-0.95, -0.95); e.expr = 'smile'; e.look(0, 0.35)

# ---------------------------------------------------------------- planos
def S(t, setup, cam, desc=''): return dict(t=t, setup=setup, cam=cam, desc=desc)
H, ST, WD, LV, AT, NR, OF = HOSP, STUDY, WED, LIV, ATTIC, NURS, OFF
SHOTS = [
    S(0.00, sh00, CM(V(H, 2.2, 0.2, 1.85), V(H, -0.5, 1.8, 0.95), V(H, 1.8, 0.5, 1.8), V(H, -0.5, 1.8, 0.95), 46), 'Papá en la cama del hospital, el hijo a un lado'),
    S(1.55, sh01, None, 'Primer plano del papá que voltea hacia su hijo'),
    S(3.10, sh02, None, 'El hijo se acerca para escuchar'),
    S(4.62, sh03, None, 'Dos: levanta la mano; el monitor se apaga'),
    S(5.54, sh04, CM(V(ST, 2.1, -1.7, 2.05), V(ST, 0, 2.2, 1.2), V(ST, 1.6, -0.7, 1.85), V(ST, 0, 2.2, 1.25), 48), 'Noches frente al tablero de pistas'),
    S(7.00, sh05, None, 'Se rasca la cabeza pensando'),
    S(8.48, sh06, None, 'Se recarga, triste: nunca encontró explicación'),
    S(10.49, sh07, CM(V(WD, 0, -6.5, 1.5), V(WD, 0, 0.7, 1.3), V(WD, 0, -3.4, 1.45), V(WD, 0, 0.7, 1.3), 38), 'La boda bajo el arco'),
    S(11.60, sh08, CM((1.8, -11.5, 2.2), (0, 4, 3.4), (1.2, -9.0, 1.9), (0, 4, 3.0), 50), 'Llegan con cajas a la vieja casa'),
    S(13.96, sh09, CM((1.7, -1.6, 2.0), (0.2, 4.2, 1.4), (1.25, -0.4, 1.9), (0.1, 4.4, 1.3), 46), 'Abre la puerta, duda'),
    S(15.25, sh10, CM(V(LV, -2.6, 2.9, 2.1), V(LV, 2.3, -2.2, 1.1), V(LV, -2.2, 2.4, 1.9), V(LV, 2.0, -1.6, 1.1), 50), 'Muebles tapados con sábanas'),
    S(17.01, sh11, CM(V(AT, 0.4, -3.7, 1.75), V(AT, 0.25, 0.5, 1.0), V(AT, 0.25, -3.0, 1.6), V(AT, 0.25, 0.5, 0.95), 50), 'Limpian el ático'),
    S(18.39, sh12, CM(V(AT, 1.0, 2.1, 1.35), V(AT, 0.4, 0.6, 0.55), V(AT, 0.9, 1.9, 1.3), V(AT, 0.4, 0.55, 0.65), 46), 'Encuentra la caja de fotos'),
    S(19.75, sh13, None, 'La foto de bebé'),
    S(21.26, sh14, CM(V(AT, 0.0, 2.55, 1.2), V(AT, 0.05, 0.1, 0.95), V(AT, 0.0, 2.3, 1.15), V(AT, 0.05, 0.1, 0.95), 46), 'Algo extraño'),
    S(22.64, sh15, CM(V(AT, -0.95, -0.35, 1.75), V(AT, -0.9, 0.3, 0.0), V(AT, -0.7, -0.25, 1.55), V(AT, -0.7, 0.3, 0.0), 42), 'Fotos en el piso: siempre dos cunas'),
    S(24.82, sh16, CM(V(NR, -1.7, -0.7, 1.55), V(NR, -0.6, 1.7, 0.6), V(NR, 1.5, -0.7, 1.55), V(NR, 0.6, 1.7, 0.6), 44), 'Las dos cunas una junto a la otra'),
    S(26.00, sh17, CM(V(NR, 0.85, -1.0, 1.55), V(NR, 0.85, 1.7, 0.75), V(NR, 0.85, -0.1, 1.45), V(NR, 0.85, 1.7, 0.75), 44), 'La cuna tapada con la sábana respira'),
    S(28.35, sh18, CM(V(LV, 0.0, -1.6, 1.35), V(LV, -0.1, 2.0, 1.05), V(LV, 0.0, -1.0, 1.3), V(LV, -0.1, 2.0, 1.05), 46), 'Recuerdo: mamá y su único hijo'),
    S(30.37, sh19, CM(V(AT, 0.7, 2.5, 1.5), V(AT, 0.2, 0.0, 0.95), V(AT, 0.6, 2.25, 1.45), V(AT, 0.2, 0.0, 0.95), 46), 'Se encoge de hombros y cierra la caja'),
    S(31.99, sh20, CM(V(OF, 3.2, -3.4, 2.4), V(OF, -0.8, 0.8, 1.0), V(OF, 2.4, -2.7, 2.1), V(OF, -0.6, 0.8, 1.0), 50), 'El jefe trae al hombre nuevo'),
    S(33.70, sh21, None, 'El nuevo: gorra y lentes oscuros'),
    S(35.19, sh22, CM(V(OF, 0, -2.6, 1.65), V(OF, 0, 1.3, 1.3), V(OF, 0, -1.6, 1.6), V(OF, 0, 1.3, 1.35), 42), 'Todos dicen que se parecen'),
    S(37.18, sh23, None, 'Siempre con gorra y lentes'),
    S(39.49, sh24, CM(V(OF, -0.2, 4.5, 1.75), V(OF, -0.05, 1.1, 1.15), V(OF, 0.0, 4.3, 1.75), V(OF, 0.15, 1.1, 1.15), 52), 'Lo saluda y el otro se va sin hablar'),
    S(41.28, sh25, CM(V(OF, -2.4, -2.9, 2.2), V(OF, 0, -0.3, 1.1), V(OF, -1.8, -2.3, 1.9), V(OF, 0, -0.3, 1.15), 46), 'Oficina vacía de noche'),
    S(43.19, sh26, None, 'Le marca a su esposa'),
    S(45.12, sh27, None, 'Ella contesta confundida'),
    S(47.22, sh28, None, 'Voltea hacia el sillón'),
    S(48.47, sh29, CM(V(LV, 0.4, -2.6, 1.35), V(LV, -0.2, 2.5, 1.0), V(LV, 0.25, -1.6, 1.25), V(LV, -0.3, 2.5, 1.0), 44), 'Alguien sentado en el sillón, de espaldas'),
    S(49.45, sh30, None, 'De perfil: es idéntico; la gorra y los lentes en la mesa'),
    S(51.30, sh31, None, 'Se congela'),
    S(52.20, sh32, CM(V(NR, 0, -1.3, 1.7), V(NR, 0, 1.7, 0.6), V(NR, 0, -0.5, 1.55), V(NR, 0, 1.7, 0.6), 44), 'Recuerda las dos cunas'),
    S(53.58, sh33, None, 'La sábana cae: otro bebé'),
    S(54.29, sh34, None, 'La última palabra de su papá'),
    S(56.11, sh35, None, 'Todo encaja'),
    S(58.79, sh36, CM((2.5, -9.5, 1.6), (0, 4, 3.4), (1.5, -6.0, 1.7), (0, 4, 3.0), 46), 'La casa de noche, ventanas encendidas'),
    S(60.05, sh37, CM(V(LV, 0.2, 2.75, 1.25), V(LV, 0.0, 0.2, 0.95), V(LV, 0.1, 2.3, 1.2), V(LV, -0.1, 0.2, 0.95), 42), 'La esposa junto al otro en el sillón'),
    S(61.31, sh38, None, 'Se le hiela la sangre; se le cae el celular'),
    S(62.75, sh39, None, 'El gemelo mira a la cámara y sonríe'),
]

SHOTS[1]['cam'] = dyn(lambda u, P: (hd('papa') + Vector((lerp(-0.25, -0.4, ease(u)), -0.75, 0.55)), hd('papa') + Vector((-0.15, 0, -0.05)), 42, 2.8))
SHOTS[2]['cam'] = dyn(lambda u, P: (Vector(V(HOSP, 1.1, lerp(0.9, 1.2, ease(u)), 2.05)), (hd('papa') + hd('prota')) / 2, 46))
SHOTS[3]['cam'] = dyn(lambda u, P: (hd('papa') + Vector((-0.3, lerp(-0.85, -0.75, ease(u)), 0.75)), hd('papa') + Vector((-0.2, -0.15, 0.12)), 46))
SHOTS[34]['cam'] = SHOTS[3]['cam']
SHOTS[33]['cam'] = dyn(lambda u, P: (hd('bebe2') + Vector((0.2, lerp(-0.85, -0.7, ease(u)), 0.9)), hd('bebe2') + Vector((0.12, 0, 0)), 42))
SHOTS[5]['cam'] = dyn(lambda u, P: (Vector(V(STUDY, 0.55, lerp(2.4, 2.25, ease(u)), 1.6)), hd('prota') + Vector((-0.05, 0, 0.0)), 44, 3.0))
SHOTS[6]['cam'] = dyn(lambda u, P: (Vector(V(STUDY, -0.5, lerp(2.2, 2.4, ease(u)), 1.5)), hd('prota') + Vector((0, 0, -0.15)), lerp(42, 50, ease(u))))
SHOTS[13]['cam'] = dyn(lambda u, P: (W['photo_hand'].location + Vector((0.05, lerp(-0.4, -0.3, ease(u)), 0.14)), W['photo_hand'].location.copy(), 40))
SHOTS[21]['cam'] = dyn(lambda u, P: (hd('gemelo') + Vector((-0.35, lerp(-1.8, -1.3, ease(u)), -0.2)), hd('gemelo') + Vector((0, 0, -0.08)), 40, 3.0))
SHOTS[23]['cam'] = dyn(lambda u, P: (hd('gemelo') + Vector((0.35, lerp(-1.1, -0.75, ease(u)), 0.0)), hd('gemelo'), 40, 2.6))
SHOTS[26]['cam'] = dyn(lambda u, P: (hd('prota') + Vector((-0.85, 1.0, 0.0)), hd('prota') + Vector((0, 0, -0.1)), 42, 3.0))
SHOTS[27]['cam'] = dyn(lambda u, P: (hd('esposa') + Vector((1.35, lerp(-0.5, -0.35, ease(u)), -0.05)), hd('esposa') + Vector((0, 0, -0.08)), 42, 3.0))
SHOTS[28]['cam'] = dyn(lambda u, P: (hd('esposa') + Vector((-0.75, lerp(0.95, 0.8, ease(u)), 0.35)), hd('gemelo') + Vector((0, 0, -0.2)), 46))
SHOTS[30]['cam'] = dyn(lambda u, P: (Vector(V(LIV, lerp(2.2, 1.3, ease(u)), 1.5, 1.45)), hd('gemelo') + Vector((0, 0, lerp(-0.45, -0.05, ease(u)))), 42))
SHOTS[31]['cam'] = dyn(lambda u, P: (hd('prota') + Vector((0.08, lerp(1.6, 0.8, ease_out(min(1, u * 1.6))), 0.0)), hd('prota'), 40, 2.6))
SHOTS[35]['cam'] = dyn(lambda u, P: (hd('prota') + Vector((math.sin(-0.6 + u * 1.2) * 1.1, math.cos(-0.6 + u * 1.2) * 1.1, 0.05)), hd('prota'), 40, 2.6))
SHOTS[38]['cam'] = dyn(lambda u, P: (hd('prota') + Vector((0.05, lerp(0.75, 0.6, ease(u)), 0.0)), hd('prota'), 40, 2.4))
SHOTS[39]['cam'] = dyn(lambda u, P: (hd('gemelo') + Vector((0.05, lerp(2.3, 0.9, ease(u)), lerp(-0.05, 0.0, u))), hd('gemelo') + Vector((0, 0, -0.03)), 40, 2.8))

# ---------------------------------------------------------------- evaluación
def shot_at(T):
    idx = 0
    for i, s in enumerate(SHOTS):
        if s['t'] <= T + 1e-6: idx = i
    s = SHOTS[idx]; end = SHOTS[idx + 1]['t'] if idx + 1 < len(SHOTS) else DURATION
    return idx, s, (T - s['t']), clamp((T - s['t']) / max(0.01, end - s['t']))

def frame(f):
    T = f / FPS
    i, s, t, u = shot_at(T)
    P = reset_frame()
    s['setup'](P, u, t, T)
    apply(P, T)
    cam = Cam(W); cs = s['cam']
    if 'dyn' in cs:
        r = cs['dyn'](u, P); pos, look, fov = r[0], r[1], r[2]; dof = r[3] if len(r) > 3 else None
    else:
        e = cs['e'](u); pos = lerp3(cs['p0'], cs['p1'], e); look = lerp3(cs['l0'], cs['l1'], e); fov = lerp(cs['fov'], cs['fov1'], e); dof = cs['dof']
    cam.set(Vector(pos), Vector(look), fov, dof)
    W['sc'].view_settings.exposure = -10 * clamp((T - 64.95) / 0.33)
    return i

def mid_frames():
    out = []
    for i, s in enumerate(SHOTS):
        e = SHOTS[i + 1]['t'] if i + 1 < len(SHOTS) else DURATION
        out.append(int(round((s['t'] + e) / 2 * FPS)))
    return out

def prep():
    """Renderiza las dos fotos viejas del cuarto de bebés (se usan como textura en el ático)."""
    sc = W['sc']; sc.render.resolution_x, sc.render.resolution_y = 1000, 750
    for name, pos, look, fov in ((PHOTO_A, V(NURS, 0, -1.5, 1.65), V(NURS, 0, 1.7, 0.55), 46), (PHOTO_B, V(NURS, -0.3, 0.2, 1.55), V(NURS, -0.25, 1.7, 0.55), 40)):
        P = reset_frame(); nurs(P); C['bebe2'].visible = False; apply(P, 1.0)
        Cam(W).set(Vector(pos), Vector(look), fov); sc.view_settings.exposure = 0.15
        sc.render.filepath = name; bpy.ops.render.render(write_still=True)
