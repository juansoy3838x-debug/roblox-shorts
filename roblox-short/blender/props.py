# Utilería reutilizable estilo Roblox: casas, pistolas de caricatura, camas, árboles, perros, changos...
import bpy, math, random
from mathutils import Vector
from lib import *

PAL = ['#ff4fa0', '#7b4dff', '#00d1ff', '#38e54d', '#ffd23f', '#ff8a00', '#ff3b3b', '#2ec4b6', '#c08bff', '#5fe0c0']

def checker_mat(c1, c2, scale=4.0, rough=0.5, name='chk'):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    ck = nt.nodes.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = scale
    ck.inputs['Color1'].default_value = hexcol(c1); ck.inputs['Color2'].default_value = hexcol(c2)
    tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], ck.inputs['Vector'])
    nt.links.new(ck.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    return m

def stripes_mat(c1, c2, scale=6.0, axis='X', name='str'):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mth = nt.nodes.new('ShaderNodeMath'); mth.operation = 'MULTIPLY'; mth.inputs[1].default_value = scale
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'; gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.5
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    nt.links.new(tc.outputs['Object'], sep.inputs[0]); nt.links.new(sep.outputs[axis], mth.inputs[0]); nt.links.new(mth.outputs[0], fr.inputs[0]); nt.links.new(fr.outputs[0], gt.inputs[0])
    nt.links.new(gt.outputs[0], mix.inputs['Factor']); mix.inputs['A'].default_value = hexcol(c1); mix.inputs['B'].default_value = hexcol(c2)
    nt.links.new(mix.outputs['Result'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.6
    return m

# ------------------------------------------------------------------ pistolas (en studs; se cuelgan de la mano, cañón hacia -Z del brazo)
def blaster(parent=None, color='#7b4dff', scale=1.0, loc=(0, 0, 0), c=None, name='gun', water=False):
    g = empty(name, loc, parent, c); g.scale = (scale,) * 3
    body = plastic(color, 0.35); dark = plastic('#2b2d42', 0.5); tip = plastic('#ff8a00', 0.35)
    if not water:
        box((0.5, 0.62, 1.55), (0, -0.05, -0.95), body, 0.14, g, c=c)            # cuerpo
        cyl(0.17, 0.6, (0, -0.1, -1.95), dark, parent=g, c=c, seg=16)            # cañón
        cyl(0.21, 0.16, (0, -0.1, -2.28), tip, parent=g, c=c, seg=16)            # punta naranja
        box((0.42, 0.95, 0.42), (0, 0.42, -0.42), dark, 0.12, g, c=c)            # mango
        torus(0.22, 0.05, (0, 0.18, -0.75), dark, g, rot=(0, PI / 2, 0), c=c)    # guardamonte
        box((0.52, 0.2, 0.5), (0, -0.4, -0.6), plastic('#ffffff', 0.3), 0.06, g, c=c)
    else:
        box((0.6, 0.7, 1.8), (0, -0.05, -1.05), body, 0.2, g, c=c)
        cyl(0.13, 0.7, (0, -0.1, -2.2), plastic('#ffffff'), parent=g, c=c, seg=16)
        sphere(0.55, (0, -0.35, -0.75), mat('#7fd6ff', 0.05, alpha=0.6), 20, g, c=c, scale=(0.9, 1, 1.2))
        box((0.45, 0.9, 0.45), (0, 0.45, -0.45), plastic('#ffd23f'), 0.12, g, c=c)
    return g

def free_gun(loc, color, c=None, scale=0.35, name='fgun'):
    """Pistola suelta (tamaño en metros ~0.8 m de largo con scale 0.35)."""
    return blaster(None, color, scale, loc, c, name)

# ------------------------------------------------------------------ casas
def house(x, y, facing, wall, roof, w=8.0, d=7.0, h=4.2, c=None, door='#7a4a2a', floors=1, win_col='#ffd27a'):
    """Casa con fachada en (x, y) mirando hacia `facing` (+1 = +Y, -1 = -Y). Devuelve dict con material de ventanas."""
    s = facing; cy = y - s * d / 2
    wm = plastic(wall, 0.7); rm = plastic(roof, 0.5)
    box((w, d, h), (x, cy, h / 2), wm, 0.08, c=c)
    r = cyl(1.0, 2.2, (x, cy, h + 1.1), rm, r2=0.02, seg=4, c=c); r.rotation_euler = (0, 0, PI / 4); r.scale = (w * 0.78, d * 0.78, 1)
    box((w + 0.3, d + 0.3, 0.25), (x, cy, h + 0.05), plastic('#ffffff', 0.5), 0.05, c=c)
    fy = y + s * 0.04
    box((1.3, 0.12, 2.3), (x, fy, 1.15), plastic(door, 0.45), 0.04, c=c)
    sphere(0.07, (x + 0.42, fy + s * 0.08, 1.15), mat('#ffd700', 0.2, 0.9), 10, c=c)
    box((2.0, 1.0, 0.18), (x, y + s * 0.5, 0.09), plastic('#d8cfc4', 0.8), 0.04, c=c)
    winm = mat(win_col, 0.2, emit=0.0, unique=True, name='win')
    wins = []
    for fl in range(floors):
        for wx in (-w / 2 + 1.6, w / 2 - 1.6):
            z = 1.9 + fl * 2.6
            box((1.5, 0.1, 1.3), (x + wx, fy, z), winm, 0, c=c)
            box((1.7, 0.16, 0.12), (x + wx, fy + s * 0.02, z + 0.7), plastic('#ffffff'), 0.03, c=c)
            box((1.7, 0.16, 0.12), (x + wx, fy + s * 0.02, z - 0.7), plastic('#ffffff'), 0.03, c=c)
            box((0.1, 0.16, 1.4), (x + wx, fy + s * 0.03, z), plastic('#ffffff'), 0.02, c=c)
            box((1.7, 0.4, 0.12), (x + wx, fy + s * 0.15, z - 0.82), plastic('#ffffff'), 0.03, c=c)
            for k in range(4):
                sphere(0.13, (x + wx - 0.55 + k * 0.37, fy + s * 0.25, z - 0.66), plastic(PAL[(k + int(x)) % len(PAL)], 0.6), 10, c=c)
            wins.append((x + wx, fy, z))
    if floors == 2:
        box((w, d, 2.6), (x, cy, h + 1.3), wm, 0.08, c=c)
        r.location.z = h + 2.6 + 1.1
    return {'winmat': winm, 'wins': wins, 'roof': r}

def lamppost(x, y, c=None, m=None):
    cyl(0.08, 4.2, (x, y, 2.1), plastic('#2b2d42', 0.4), c=c, seg=12)
    sphere(0.28, (x, y, 4.3), m or glow('#fff3c4', 2.0), 16, c=c)
    return point_light((x, y, 4.0), '#ffcf8a', 0, 0.3, c=c, name='lamp')

def tree(x, y, c=None, h=3.0, r=1.6, col='#38c25a'):
    cyl(0.25, h, (x, y, h / 2), plastic('#7a4a2a', 0.8), c=c, seg=10)
    rr = random.Random(int(x * 13 + y * 7))
    for i in range(5):
        ico(r * (0.65 + rr.random() * 0.3), (x + rr.uniform(-0.7, 0.7), y + rr.uniform(-0.7, 0.7), h + r * 0.5 + rr.uniform(-0.2, 0.7)), plastic(col, 0.7), 2, c=c, smooth=True)

def bush(x, y, c=None, col='#2fae4f', flowers=True):
    rr = random.Random(int(x * 31 + y * 17))
    ico(0.55, (x, y, 0.4), plastic(col, 0.8), 2, c=c, smooth=True, scale=(1.2, 1, 0.8))
    if flowers:
        for k in range(4): sphere(0.1, (x + rr.uniform(-0.5, 0.5), y + rr.uniform(-0.4, 0.4), 0.72 + rr.random() * 0.1), plastic(rr.choice(PAL), 0.4), 8, c=c)

def cloud(x, y, z, c=None, s=1.0):
    m = mat('#ffffff', 0.9, emit=0.25)
    for dx, dz, r in ((0, 0, 2.2), (2.2, -0.3, 1.7), (-2.2, -0.3, 1.6), (1.0, 0.9, 1.6), (-1.0, 0.7, 1.4)):
        sphere(r * s, (x + dx * s, y, z + dz * s), m, 16, c=c)

# ------------------------------------------------------------------ interiores
def bed(x, y, yaw, sheet='#4f9bff', c=None, length=2.3, width=1.2):
    g = empty('bed', (x, y, 0), c=c); g.rotation_euler = (0, 0, yaw)
    box((width + 0.1, length, 0.4), (0, 0, 0.2), plastic('#8a5a3a', 0.6), 0.05, g, c=c)
    box((width + 0.1, 0.12, 1.1), (0, length / 2, 0.55), plastic('#8a5a3a', 0.6), 0.04, g, c=c)
    box((width, length - 0.1, 0.25), (0, -0.05, 0.52), plastic('#ffffff', 0.8), 0.08, g, c=c)
    box((width * 0.75, 0.42, 0.18), (0, length / 2 - 0.35, 0.72), plastic('#ffffff', 0.9), 0.07, g, c=c)
    blanket = box((width + 0.06, length * 0.68, 0.3), (0, -length * 0.16, 0.74), plastic(sheet, 0.85), 0.1, g, c=c)
    return g, blanket

def rug(x, y, w, h, c1, c2, c=None):
    o = cyl(1, 0.03, (x, y, 0.015), plastic(c1, 0.95), seg=40, c=c); o.scale = (w / 2, h / 2, 1)
    o2 = cyl(1, 0.035, (x, y, 0.017), plastic(c2, 0.95), seg=40, c=c); o2.scale = (w / 2 * 0.7, h / 2 * 0.7, 1)

def room(x0, x1, y0, y1, h, wall, floor_m, c=None, ceiling=True, skip=()):
    box((x1 - x0, y1 - y0, 0.1), ((x0 + x1) / 2, (y0 + y1) / 2, -0.05), floor_m, 0, c=c)
    wm = plastic(wall, 0.85) if isinstance(wall, str) else wall
    if 'N' not in skip: box((x1 - x0, 0.2, h), ((x0 + x1) / 2, y1 + 0.1, h / 2), wm, 0, c=c)
    if 'S' not in skip: box((x1 - x0, 0.2, h), ((x0 + x1) / 2, y0 - 0.1, h / 2), wm, 0, c=c)
    if 'W' not in skip: box((0.2, y1 - y0, h), (x0 - 0.1, (y0 + y1) / 2, h / 2), wm, 0, c=c)
    if 'E' not in skip: box((0.2, y1 - y0, h), (x1 + 0.1, (y0 + y1) / 2, h / 2), wm, 0, c=c)
    if ceiling: box((x1 - x0 + 0.4, y1 - y0 + 0.4, 0.1), ((x0 + x1) / 2, (y0 + y1) / 2, h + 0.05), plastic('#fffaf2', 0.9), 0, c=c)

# ------------------------------------------------------------------ animales
class Dog:
    def __init__(self, name, color='#c9884d', c=None):
        self.c = c or coll('dog_' + name); use(self.c)
        self.root = empty(name); r = self.root
        fur = plastic(color, 0.7); dark = plastic('#3b2a20', 0.6); light = plastic('#f1d9b5', 0.7)
        self.body = box((0.55, 1.0, 0.5), (0, 0, 0.45), fur, 0.15, r)
        self.headp = empty('dh', (0, -0.55, 0.7), r)
        box((0.5, 0.48, 0.45), (0, 0, 0), fur, 0.15, self.headp)
        box((0.3, 0.3, 0.22), (0, -0.32, -0.08), light, 0.08, self.headp)
        sphere(0.07, (0, -0.48, -0.02), dark, 10, self.headp)
        for sx in (-1, 1):
            box((0.12, 0.2, 0.32), (sx * 0.26, 0.05, 0.12), dark, 0.05, self.headp).rotation_euler = (0, sx * 0.4, 0)
            box((0.1, 0.03, 0.025), (sx * 0.12, -0.235, 0.06), dark, 0, self.headp)   # ojos cerrados
        for sx, sy in ((-1, -1), (1, -1), (-1, 1), (1, 1)): box((0.16, 0.16, 0.3), (sx * 0.18, sy * 0.36, 0.15), fur, 0.05, r)
        self.tail = cyl(0.05, 0.4, (0, 0.55, 0.65), fur, parent=r, seg=8); self.tail.rotation_euler = (0.8, 0, 0)
        self.zs = [text('Z', 0.22, (0.2, -0.6, 1.0 + i * 0.25), plastic('#ffffff', 0.4), 0.03, parent=r) for i in range(3)]
    def place(self, x, y, yaw, T):
        self.root.location = (x, y, 0); self.root.rotation_euler = (0, 0, yaw)
        br = 1 + math.sin(T * 2.2) * 0.05; self.body.scale = (br, 1, br)
        for i, z in enumerate(self.zs):
            ph = (T * 0.45 + i / 3) % 1; z.location = (0.25 + ph * 0.3, -0.6, 0.95 + ph * 0.9); z.scale = (0.6 + ph,) * 3
        self.root.location.z = -0.12   # echado
