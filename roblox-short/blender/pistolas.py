# Historia: "En este pueblo todos tienen pistola" (74.9 s) — versión Blender/Eevee, colorida.
# Pistolas de caricatura (de juguete); al final todas son pistolas de agua. Cara clásica de Roblox, sin gráficos 2D encima.
import bpy, math, random, os
from mathutils import Vector
from lib import *
from props import *

AUDIO = os.path.join(HERE, '..', 'audio', 'pistolas.mp3')
DURATION = 74.92
FPS = 60

# ---------------------------------------------------------------- voz
CHUNKS = [
    (0, 0.65, 'En este pueblo'), (0.8, 1.7, 'todos tienen pistola.'), (2.04, 3.52, 'Aquí cualquiera puede comprar una.'), (3.89, 5.54, 'Entras a la tienda, señalas la pared y'),
    (5.64, 6.37, 'sales con una.'), (6.69, 7.56, 'Mi vecino tiene tres,'), (7.85, 9.96, 'mi abuela guarda una en su bolsa junto a sus dulces'),
    (10.18, 13.7, 'y mi hermanito de doce años tiene una aunque ni sabe amarrarse las agujetas.'), (14.03, 15.73, 'Hasta el chango del vecino tiene pistola'),
    (15.9, 17.27, 'y nadie sabe quién se la vendió.'), (17.66, 18.3, 'Pero hay un problema.'), (18.7, 20.12, 'Cada noche, cuando estoy acostado,'), (20.31, 20.69, 'se oye'),
    (20.88, 21.47, '¡PA PA PA PA!'), (21.81, 23.43, 'y nadie en este pueblo puede dormir.'), (23.82, 25.04, 'Alguien tenía que arreglar esto,'), (25.29, 26.31, 'y ese alguien era yo.'),
    (26.73, 28.45, 'Así que una noche, cuando todos dormían,'), (28.65, 30.05, 'me escabullí a mi compu y busqué'), (30.16, 31.78, 'cómo hacer una poción de convencimiento.'),
    (32.15, 33.42, 'Tres gotas de baba de caracol,'), (33.64, 35.31, 'una cucharada de aceite de direccionales'), (35.48, 36.43, 'y un plátano podrido,'),
    (36.66, 38.46, 'revuelto en la tina hasta brillar morado.'), (38.92, 40.84, 'La noche siguiente me colé a la casa del presidente.'), (41.16, 42.02, 'Pasé a los guardias,'),
    (42.14, 42.86, 'pasé a los perros'), (43.04, 44.5, 'y llegué hasta la ventana de su cuarto.'), (44.86, 45.16, 'Toqué'), (45.25, 45.7, 'y le dije,'), (46.05, 46.8, 'señor presidente,'),
    (47.05, 48.21, 'quiere jugo de uva gratis.'), (48.58, 49.28, 'Se lo tomó todo,'), (49.54, 51.33, 'sus ojos empezaron a girar y le susurré,'), (51.69, 52.38, 'cambie la ley,'),
    (52.68, 53.76, 'prohíba las pistolas.'), (54.19, 56.78, 'Al día siguiente el presidente salió en todas las teles y dijo,'),
    (57.12, 59.8, 'hoy anuncio que las pistolas quedan prohibidas en todo el mundo.'), (60.2, 62.11, 'Todos tuvieron que tirar sus pistolas al barranco.'),
    (62.44, 63.47, 'Mi vecino tiró las tres,'), (63.67, 64.63, 'mi abuela tiró la suya,'), (64.84, 65.93, 'mi hermanito tiró la suya'), (66.08, 67.43, 'y hasta el chango tiró la suya,'),
    (67.66, 69.1, 'y luego tiró su plátano por si acaso.'), (69.49, 70.02, 'Esa noche,'), (70.13, 70.8, 'por primera vez,'), (71.08, 72.07, 'todo el pueblo durmió.'),
    (72.46, 73.31, 'Ahora en este pueblo'), (73.42, 74.71, 'todos tienen pistola de agua.'),
]
WORDS = []
for t0, t1, txt in CHUNKS:
    ws = txt.split(); wt = [max(1, len([1 for i, ch in enumerate(w.lower()) if ch in 'aeiouáéíóú' and (i == 0 or w.lower()[i - 1] not in 'aeiouáéíóú')])) + 0.35 for w in ws]
    tot = sum(wt); t = t0
    for w, k in zip(ws, wt):
        d = (t1 - t0) * k / tot; WORDS.append((t, w.strip('.,¡!¿?').lower())); t += d
def at(word, approx):
    hits = [t for t, w in WORDS if w == word.lower()]
    if not hits: raise Exception('palabra ' + word)
    return round(min(hits, key=lambda t: abs(t - approx)), 2)
PA_T = [t for t, w in WORDS if w == 'pa']

# ---------------------------------------------------------------- orígenes de los sets
NF, SF = 8.5, -8.5
SHOP = Vector((0, 200, 0)); KIDS = Vector((200, 0, 0)); BATH = Vector((200, 40, 0)); PRES = Vector((0, -200, 0))
PRESS = Vector((-200, 0, 0)); TVS = Vector((-200, 40, 0)); GLOBE = Vector((-200, -200, 0)); CLIFF = Vector((200, -200, 0))
W = {}; C = {}; SETS = {}

def V(o, x, y, z=0): return (o.x + x, o.y + y, o.z + z)

# ---------------------------------------------------------------- construcción
def build():
    global W
    W.update(reset_scene())
    W['sun'] = sun_light((math.radians(52), 0, math.radians(35)), '#fff1d6', 4.5, 2.5)
    W['moon_l'] = sun_light((math.radians(60), 0, math.radians(-150)), '#9db4ff', 0.0, 1.0, name='luna')
    W['fill'] = sun_light((math.radians(-65), 0, math.radians(20)), '#b9a8ff', 0.0, 10.0, name='relleno'); W['fill'].data.use_shadow = False
    for n in ('town', 'shop', 'kids', 'bath', 'pres', 'press', 'tvs', 'globe', 'cliff'): SETS[n] = coll('set_' + n)
    build_town(); build_shop(); build_kids(); build_bath(); build_pres(); build_press(); build_tvs(); build_globe(); build_cliff()
    build_cast()

def build_town():
    c = SETS['town']; use(c)
    box((400, 400, 0.2), (0, 0, -0.1), plastic('#6fdc5a', 0.9), 0)
    box((120, 8, 0.06), (0, 0, 0.03), plastic('#4a4f63', 0.8), 0)
    for x in range(-58, 60, 4): box((2.0, 0.22, 0.02), (x, 0, 0.07), plastic('#ffd23f', 0.6), 0)
    for s in (1, -1):
        box((120, 2.4, 0.18), (0, s * 5.2, 0.09), plastic('#efe9de', 0.8), 0)
        box((120, 0.25, 0.22), (0, s * 4.05, 0.11), plastic('#ff5d8f', 0.6), 0)
    W['houses'] = []
    for x, wall, roof in ((-26, '#ff7eb6', '#7b4dff'), (-13, '#5fe0c0', '#ff5d5d'), (13, '#59b7ff', '#ff9f1c'), (26, '#c08bff', '#2ec4b6'), (-39, '#ffd23f', '#e84393'), (39, '#ff9f43', '#5f27cd')):
        W['houses'].append(house(x, NF, -1, wall, roof, c=c))
    for x, wall, roof in ((-26, '#ff9f43', '#3d5afe'), (-13, '#b8f05a', '#e84393'), (0, '#ffb3a7', '#6c5ce7'), (13, '#00cec9', '#fdcb6e'), (26, '#ff6b6b', '#48dbfb'), (-39, '#a29bfe', '#00b894'), (39, '#fd79a8', '#0984e3')):
        W['houses'].append(house(x, SF, 1, wall, roof, c=c))
    # tienda de pistolas
    box((11, 7, 5.6), (0, NF + 3.5, 2.8), plastic('#ffd23f', 0.6), 0.1)
    box((11.4, 7.4, 0.5), (0, NF + 3.5, 5.85), plastic('#ff4fa0', 0.5), 0.1)
    for i in range(10): box((1.1, 1.6, 0.12), (-4.95 + i * 1.1, NF - 0.7, 3.55), plastic('#ff3b3b' if i % 2 else '#ffffff', 0.6), 0.02, rot=(-0.5, 0, 0))
    box((1.8, 0.12, 2.6), (0, NF - 0.02, 1.3), plastic('#2ec4b6', 0.4), 0.04)
    W['shopwin'] = mat('#bfe9ff', 0.1, emit=0.6, ecolor='#ffe8b0', unique=True)
    for x in (-3.3, 3.3):
        box((3.4, 0.1, 2.0), (x, NF - 0.02, 1.7), W['shopwin'], 0)
        box((3.6, 0.2, 0.15), (x, NF - 0.05, 0.65), plastic('#ffffff'), 0.03)
        for k in range(4): blaster(None, PAL[k + (2 if x > 0 else 0)], 0.3, (x - 1.1 + k * 0.75, NF + 0.2, 1.75), c)
    W['neon'] = mat('#ff4fd8', 0.3, emit=6.0, unique=True)
    text('PISTOLAS', 1.05, (0, NF - 0.12, 4.55), W['neon'], 0.12)
    box((7.6, 0.12, 1.5), (0, NF - 0.03, 4.55), plastic('#3a1f5c', 0.4), 0.05)
    blaster(None, '#38e54d', 0.45, (-4.6, NF - 0.2, 4.95), c).rotation_euler = (0, -PI / 2, 0)
    blaster(None, '#00d1ff', 0.45, (4.6, NF - 0.2, 4.15), c).rotation_euler = (0, PI / 2, 0)
    # porche del vecino
    box((6, 2.0, 0.35), (13, NF - 1.0, 0.17), plastic('#c98b52', 0.7), 0.04)
    for x in (10.2, 15.8): box((0.2, 0.2, 2.6), (x, NF - 1.9, 1.5), plastic('#ffffff'), 0.03)
    box((6, 2.3, 0.15), (13, NF - 1.0, 2.85), plastic('#ff9f1c'), 0.04)
    box((2.0, 0.08, 0.6), (11.0, NF - 1.95, 0.7), plastic('#ffffff'), 0.02); box((2.0, 0.08, 0.6), (15.0, NF - 1.95, 0.7), plastic('#ffffff'), 0.02)
    # porche de la abuela con mecedora
    box((6, 2.0, 0.35), (0, SF + 1.0, 0.17), plastic('#c98b52', 0.7), 0.04)
    for x in (-2.8, 2.8): box((0.2, 0.2, 2.6), (x, SF + 1.9, 1.5), plastic('#ffffff'), 0.03)
    box((6, 2.3, 0.15), (0, SF + 1.0, 2.85), plastic('#6c5ce7'), 0.04)
    W['rocker'] = rocker = empty('mecedora', (1.6, SF + 1.1, 0.35))
    rk = plastic('#b5651d', 0.5)
    box((0.85, 0.8, 0.1), (0, 0, 0.5), rk, 0.03, rocker); box((0.85, 0.1, 1.0), (0, -0.42, 1.0), rk, 0.03, rocker)
    box((0.85, 0.75, 0.08), (0, 0.0, 0.52), plastic('#ff7eb6', 0.9), 0.03, rocker)
    for sx in (-0.42, 0.42):
        torus(0.9, 0.04, (sx, 0, 0.92), rk, rocker, rot=(0, PI / 2, 0), arc=0.3).rotation_euler = (PI / 2 + 0.5, 0, PI / 2)
        box((0.06, 0.06, 0.5), (sx, -0.3, 0.25), rk, 0.01, rocker); box((0.06, 0.06, 0.5), (sx, 0.3, 0.25), rk, 0.01, rocker)
    # árbol del chango
    cyl(0.35, 5.4, (19.5, 7.2, 2.7), plastic('#7a4a2a', 0.8), seg=12)
    br = cyl(0.17, 3.2, (18.0, 7.2, 3.05), plastic('#7a4a2a', 0.8), seg=10); br.rotation_euler = (0, PI / 2, 0)
    for dx, dy, dz, r in ((0, 0, 4.9, 2.0), (1.3, 0.4, 4.4, 1.5), (-1.2, -0.3, 4.6, 1.6), (0.3, 0.8, 5.6, 1.4), (-0.4, -0.7, 5.4, 1.3)):
        ico(r, (20.0 + dx * 0.8, 7.6 + dy, dz + 1.9), plastic('#2fbf4f', 0.7), 2, smooth=True)
    for k in range(5): sphere(0.18, (19.2 + k * 0.5, 6.6 + (k % 2) * 0.4, 5.6 + (k % 3) * 0.4), plastic('#ffd23f', 0.5), 10, scale=(0.6, 0.6, 1.5))
    # árboles, arbustos, faroles, nubes, cerros
    for x in (-32.5, -6.5, 6.5, 32.5): tree(x, 7.0, c, 2.6, 1.3, random.choice(['#2fbf4f', '#38e54d', '#1fae6a']))
    for x in (-32.5, -19.5, -6.5, 6.5, 19.5, 32.5): tree(x, -7.0, c, 2.6, 1.3, random.choice(['#2fbf4f', '#38e54d', '#1fae6a']))
    for x in range(-44, 46, 3):
        if abs(x) > 3: bush(x + 0.5, 6.6, c); bush(x - 0.5, -6.6, c)
    W['lampglow'] = mat('#fff3c4', 0.4, emit=0.001, unique=True)
    W['lamps'] = [lamppost(x, s * 4.35, c, W['lampglow']) for x in (-19.5, -6.5, 6.5, 19.5) for s in (1, -1)]
    # bolsa abierta de la abuela (en su regazo)
    W['purse'] = pg = empty('bolsa', (1.6, SF + 1.42, 1.21))
    pm = plastic('#ff3b8f', 0.5)
    box((0.5, 0.32, 0.04), (0, 0, 0), pm, 0.01, pg)
    for (sx, sy, w, d) in ((0, -0.16, 0.5, 0.04), (0, 0.16, 0.5, 0.04), (-0.25, 0, 0.04, 0.32), (0.25, 0, 0.04, 0.32)): box((w, d, 0.3), (sx, sy, 0.15), pm, 0.01, pg)
    torus(0.2, 0.025, (0, 0, 0.3), plastic('#ffd23f', 0.2), pg, rot=(PI / 2, 0, 0), arc=0.5).rotation_euler = (PI / 2, 0, 0)
    rp = random.Random(8)
    for k in range(14): sphere(0.045, (rp.uniform(-0.2, 0.2), rp.uniform(-0.12, 0.12), 0.1 + rp.random() * 0.12), plastic(rp.choice(PAL), 0.25), 12, pg, scale=(1.4, 1, 1) if k % 3 == 0 else None)
    for k in range(5):
        o = cyl(0.025, 0.12, (rp.uniform(-0.18, 0.18), rp.uniform(-0.1, 0.1), 0.2), stripes_mat('#ffffff', '#ff3b3b', 30, 'Z'), parent=pg, seg=10); o.rotation_euler = (rp.random(), rp.random(), 0)
    blaster(pg, '#38e54d', 0.085, (0.0, 0.02, 0.27), c).rotation_euler = (0, PI / 2, 0.2)
    W['lampglobes'] = []
    for x in (-50, -30, 0, 28, 52): cloud(x, 70, 26 + (x % 7), c, 1.6)
    for x, r in ((-70, 22), (-30, 26), (15, 20), (55, 28), (90, 24)): ico(r, (x, 110, -4), plastic('#4cc76a', 0.9), 2, smooth=True, scale=(1.6, 1, 0.7))
    for x, r in ((-60, 20), (0, 24), (60, 22)): ico(r, (x, -110, -4), plastic('#4cc76a', 0.9), 2, smooth=True, scale=(1.6, 1, 0.7))
    W['moon'] = sphere(5, (-40, 120, 10), mat('#fff6d8', 0.5, emit=6.0), 32)
    rr = random.Random(5); W['stars'] = []
    sm = mat('#ffffff', 0.5, emit=8.0)
    for i in range(160):
        a = rr.uniform(-1.3, 1.3); e = rr.uniform(0.25, 1.2)
        W['stars'].append(sphere(0.25, (math.sin(a) * 150, math.cos(a) * 150, 10 + math.sin(e) * 110), sm, 6))
    # flashes del PA PA (en el cielo del pueblo, se ven por la ventana del cuarto también)
    W['town_rows'] = []

def build_shop():
    c = SETS['shop']; use(c); O = SHOP
    room(O.x - 6, O.x + 6, O.y - 5, O.y + 5, 3.6, '#ffe0f0', checker_mat('#ffffff', '#7b4dff', 0.8, name='piso'), c, skip=('S',))
    box((4.5, 0.2, 3.6), V(O, -3.75, -5.1, 1.8), plastic('#ffe0f0', 0.85), 0); box((4.5, 0.2, 3.6), V(O, 3.75, -5.1, 1.8), plastic('#ffe0f0', 0.85), 0)
    box((3.0, 0.2, 1.2), V(O, 0, -5.1, 3.0), plastic('#ffe0f0', 0.85), 0)
    box((11.6, 0.1, 3.0), V(O, 0, 4.88, 1.7), plastic('#c7a17a', 0.8), 0)          # tablero
    rr = random.Random(3)
    for row in range(4):
        for col in range(9):
            g = blaster(None, PAL[(row * 3 + col) % len(PAL)], 0.32, V(O, -4.8 + col * 1.2, 4.75, 0.75 + row * 0.72), c)
            g.rotation_euler = (0, PI / 2, 0)
    box((6, 1.0, 1.1), V(O, 0, 2.2, 0.55), plastic('#00d1ff', 0.4), 0.06)
    box((6.2, 1.2, 0.1), V(O, 0, 2.2, 1.12), plastic('#ffffff', 0.3), 0.03)
    text('¡OFERTA!', 0.5, V(O, 0, 4.7, 3.15), mat('#fff15c', 0.3, emit=5), 0.06)
    for x in (-3, 0, 3): area_light(V(O, x, 0, 3.4), V(O, x, 0, 0), 2.5, '#fff4e6', 260, c)
    point_light(V(O, 0, -2, 2.6), '#ff7ad9', 120, 0.5, c)

def build_kids():
    c = SETS['kids']; use(c); O = KIDS
    floor = plastic('#e0b07a', 0.7)
    box((8, 8, 0.1), V(O, 0, 0, -0.05), floor, 0)
    wall = plastic('#8fd3ff', 0.85)
    box((8, 0.2, 3), V(O, 0, -4.1, 1.5), wall, 0); box((0.2, 8, 3), V(O, -4.1, 0, 1.5), wall, 0); box((0.2, 8, 3), V(O, 4.1, 0, 1.5), wall, 0)
    # muro norte con ventana (x -2..0, z 1.1..2.5)
    box((2.0, 0.2, 3), V(O, -3.0, 4.1, 1.5), wall, 0); box((4.0, 0.2, 3), V(O, 2.0, 4.1, 1.5), wall, 0)
    box((2.0, 0.2, 1.1), V(O, -1.0, 4.1, 0.55), wall, 0); box((2.0, 0.2, 0.5), V(O, -1.0, 4.1, 2.75), wall, 0)
    for z in (1.1, 2.5): box((2.2, 0.35, 0.1), V(O, -1.0, 4.05, z), plastic('#ffffff'), 0.03)
    for x in (-2.05, 0.05, -1.0): box((0.1, 0.3, 1.5), V(O, x, 4.05, 1.8), plastic('#ffffff'), 0.02)
    box((8.4, 8.4, 0.1), V(O, 0, 0, 3.05), plastic('#fffaf2', 0.9), 0)
    W['kids_curtain'] = [box((0.4, 0.1, 1.7), V(O, x, 3.9, 1.85), plastic('#ffd23f', 0.9), 0.04) for x in (-2.3, 0.3)]
    # camas: la del protagonista bajo la ventana, la del hermanito al este
    W['bed_p'], W['blk_p'] = bed(O.x - 1.0, O.y + 2.7, 0, '#ff7a3d', c)
    W['bed_h'], W['blk_h'] = bed(O.x + 2.7, O.y + 2.7, 0, '#38e54d', c)
    rug(O.x + 0.6, O.y - 0.3, 3.0, 2.2, '#ff7eb6', '#ffd23f', c)
    # escritorio y compu (pared sur, lado este)
    box((1.8, 0.8, 0.08), V(O, 2.6, -3.5, 0.82), plastic('#ffffff', 0.4), 0.02)
    for x in (1.8, 3.4): box((0.08, 0.7, 0.8), V(O, x, -3.5, 0.4), plastic('#ffffff', 0.4), 0.01)
    box((1.1, 0.08, 0.7), V(O, 2.6, -3.7, 1.35), plastic('#20232a', 0.3), 0.03)
    W['screen_m'] = mat('#e8f1ff', 0.3, emit=2.0, unique=True)
    box((1.0, 0.02, 0.6), V(O, 2.6, -3.655, 1.35), W['screen_m'], 0)
    box((0.7, 0.25, 0.04), V(O, 2.6, -3.3, 0.88), plastic('#2b2d42', 0.4), 0.01)
    box((0.6, 0.6, 0.08), V(O, 2.6, -2.55, 0.5), plastic('#ff4fa0', 0.6), 0.03); box((0.6, 0.08, 0.6), V(O, 2.6, -2.25, 0.85), plastic('#ff4fa0', 0.6), 0.03)
    # buscador en pantalla (texto que se escribe)
    tm = mat('#1a1a2e', 0.5, emit=0.6)
    box((0.85, 0.01, 0.1), V(O, 2.6, -3.643, 1.42), mat('#ffffff', 0.3, emit=1.5), 0)
    W['search'] = text('', 0.032, V(O, 2.83, -3.637, 1.42), tm, 0.002, rot=(PI / 2, 0, PI), align='LEFT')
    text('BUSCAR', 0.07, V(O, 2.6, -3.64, 1.56), mat('#4f6bff', 0.3, emit=2.5), 0.002, rot=(PI / 2, 0, PI))
    W['screen_light'] = point_light(V(O, 2.6, -3.1, 1.4), '#5fa8ff', 0, 0.4, c, 'pantalla')
    # juguetes y repisa
    box((1.4, 0.35, 0.06), V(O, -3.0, -3.8, 1.9), plastic('#ffffff'), 0.02)
    for k, col in enumerate(('#ff3b3b', '#ffd23f', '#38e54d', '#7b4dff')): box((0.22, 0.22, 0.22), V(O, -3.5 + k * 0.33, -3.8, 2.04), plastic(col), 0.05)
    sphere(0.25, V(O, 1.6, 1.0, 0.25), stripes_mat('#ff3b3b', '#ffffff', 8, 'Z'), 20)
    box((0.9, 0.5, 1.0), V(O, -3.5, -1.5, 0.5), plastic('#ff9f43', 0.6), 0.05)
    W['kid_lamp'] = point_light(V(O, 0, 0, 2.7), '#fff1d6', 0, 1.0, c, 'techo')
    W['kid_night'] = point_light(V(O, -1.0, 2.0, 2.3), '#8ea8ff', 0, 1.0, c, 'luzluna')
    # afuera de la ventana: pueblo de noche con ventanas y destellos
    W['back_wins'] = []
    for i, x in enumerate((-9, -4, 1, 6)):
        col = PAL[i * 2 % len(PAL)]
        box((4, 3, 4), V(O, x, 16 + (i % 2) * 2, 2), plastic(col, 0.7), 0.05)
        cyl(1.0, 1.6, V(O, x, 16 + (i % 2) * 2, 4.8), plastic(PAL[(i * 2 + 3) % len(PAL)], 0.6), r2=0.02, seg=4).scale = (2.8, 2.2, 1)
        wm = mat('#ffd27a', 0.2, emit=3.0, unique=True); W['back_wins'].append(wm)
        for wx in (-0.9, 0.9): box((0.9, 0.1, 0.9), V(O, x + wx, 14.45 + (i % 2) * 2, 2.2), wm, 0)
    box((60, 30, 0.1), V(O, 0, 20, 0), plastic('#2a6b3a', 0.9), 0)
    W['kids_moon'] = sphere(1.3, V(O, -2.4, 30, 6.5), mat('#fff6d8', 0.5, emit=8.0), 24)
    W['flashes'] = []
    for i, (x, z, col) in enumerate(((-3.5, 2.6, '#ff4fd8'), (0.5, 3.2, '#00e5ff'), (-1.5, 3.6, '#ffe14d'), (2.0, 2.4, '#5dff6b'))):
        s = sphere(1.0, V(O, x, 11, z), mat(col, 0.3, emit=25.0), 20)
        l = point_light(V(O, x, 10, z), col, 0, 0.5, c, 'flash')
        W['flashes'].append((s, l))

def build_bath():
    c = SETS['bath']; use(c); O = BATH
    room(O.x - 3.5, O.x + 3.5, O.y - 3.5, O.y + 3.5, 3.0, checker_mat('#7ee8fa', '#ffffff', 3.0, 0.3, 'azulejo'), checker_mat('#ffffff', '#ff7eb6', 1.2, 0.4, 'piso_b'), c)
    tm = plastic('#ffffff', 0.15)
    tx, ty = O.x, O.y + 2.7
    box((2.8, 1.4, 0.12), (tx, ty, 0.06), tm, 0.05)
    box((2.8, 0.14, 0.75), (tx, ty - 0.63, 0.375), tm, 0.06); box((2.8, 0.14, 0.75), (tx, ty + 0.63, 0.375), tm, 0.06)
    box((0.14, 1.4, 0.75), (tx - 1.33, ty, 0.375), tm, 0.06); box((0.14, 1.4, 0.75), (tx + 1.33, ty, 0.375), tm, 0.06)
    for sx in (-1.15, 1.15):
        for sy in (-0.5, 0.5): sphere(0.1, (tx + sx, ty + sy, 0.02), mat('#ffd700', 0.2, 0.9), 10)
    W['liquid_m'] = mat('#8ef05b', 0.1, emit=0.0, unique=True)
    W['liquid'] = box((2.5, 1.1, 0.06), (tx, ty, 0.3), W['liquid_m'], 0.02)
    W['tub_light'] = point_light((tx, ty, 1.3), '#b04dff', 0, 0.8, c, 'tina')
    W['bubbles'] = [sphere(0.08 + (i % 3) * 0.03, (tx, ty, 0.5), mat('#d58bff', 0.1, emit=2.0), 12) for i in range(14)]
    # lavabo, espejo, repisa, toalla, regadera
    box((1.0, 0.6, 0.85), V(O, 2.6, -1.0, 0.43), plastic('#ffffff', 0.3), 0.06); box((0.12, 1.2, 1.0), V(O, 3.42, -1.0, 1.7), mat('#dfefff', 0.02, 0.9), 0.03)
    box((0.3, 1.6, 0.06), V(O, -3.3, -0.5, 1.6), plastic('#ffffff'), 0.02)
    for k in range(4): cyl(0.08, 0.3, V(O, -3.3, -1.1 + k * 0.4, 1.8), plastic(PAL[k]), seg=12)
    box((0.05, 0.6, 1.0), V(O, -3.42, 1.4, 1.4), plastic('#ffd23f', 0.9), 0.02)
    cyl(0.18, 0.06, (tx - 1.1, ty + 0.55, 2.1), plastic('#c0c0c0', 0.2, ), seg=16)
    sphere(0.12, V(O, 1.6, 2.0, 0.83), plastic('#ffd23f'), 14)   # patito en la orilla
    area_light(V(O, 0, 0, 2.9), V(O, 0, 0, 0), 3.0, '#ffffff', 350, c)
    # ingredientes en la orilla de la tina
    W['oil'] = empty('aceite', (tx + 1.0, ty - 0.66, 0.76))
    cyl(0.12, 0.38, (0, 0, 0.19), plastic('#ff8a00', 0.2), parent=W['oil'], seg=16); cyl(0.05, 0.12, (0, 0, 0.44), plastic('#2b2d42'), parent=W['oil'], seg=10)
    W['oil_blink'] = mat('#ffb000', 0.3, emit=0.0, unique=True)
    sphere(0.06, (0, -0.12, 0.25), W['oil_blink'], 10, W['oil'])
    W['snail'] = empty('caracol', (tx - 1.0, ty - 0.66, 0.76))
    cyl(0.1, 0.25, (0, 0, 0.12), mat('#b5f5ff', 0.05, alpha=0.6), parent=W['snail'], seg=14); torus(0.07, 0.03, (0, -0.02, 0.32), plastic('#c98b52'), W['snail'], rot=(PI / 2, 0, 0))
    W['drops'] = [sphere(0.035, (0, 0, 0), mat('#c8ff6b', 0.1, emit=1.0), 10) for _ in range(3)]
    W['banana_f'] = make_banana(c, rotten=True)
    W['flies'] = [sphere(0.03, (0, 0, 0), plastic('#111111'), 8) for _ in range(4)]

def make_banana(c, rotten=False, parent=None):
    g = empty('platano', (0, 0, 0), parent, c)
    col = '#9c7a1a' if rotten else '#ffd23f'
    t = torus(0.35, 0.09, (0, 0, 0), plastic(col, 0.5), g, rot=(PI / 2, 0, 0), arc=0.42, c=c); t.rotation_euler = (PI / 2, 0, 0.5)
    if rotten:
        for k in range(4): sphere(0.05, (0.2 - k * 0.1, 0, 0.25 + (k % 2) * 0.05), plastic('#3b2a10', 0.7), 8, g, c=c)
    return g

def build_pres():
    c = SETS['pres']; use(c); O = PRES
    box((90, 60, 0.2), V(O, 0, -10, -0.1), plastic('#3fae4a', 0.9), 0)
    box((3, 12, 0.05), V(O, 0, 3.5, 0.03), plastic('#e9e2d0', 0.8), 0)
    wm = plastic('#ffffff', 0.55)
    box((26, 12, 9), V(O, 0, -11, 4.5), wm, 0.1)
    box((27, 13, 0.6), V(O, 0, -11, 9.3), plastic('#e8ecf5', 0.5), 0.1)
    cyl(3.5, 3.0, V(O, 0, -11, 10.5), plastic('#dfe6f5', 0.4), r2=0.3, seg=32)
    cyl(0.06, 3.0, V(O, 0, -11, 13.5), plastic('#c0c0c0'), seg=8)
    box((1.4, 0.05, 0.9), V(O, 0.75, -11, 14.5), stripes_mat('#ff3b3b', '#ffffff', 5, 'Z'), 0)
    for x in (-6, -3.6, -1.2, 1.2, 3.6, 6): cyl(0.35, 7.5, V(O, x, -3.6, 3.75), plastic('#ffffff', 0.4), seg=20)
    box((14, 3.2, 0.6), V(O, 0, -3.8, 7.8), wm, 0.05)
    tri = cyl(1, 2.2, V(O, 0, -3.8, 9.2), wm, r2=0.02, seg=3); tri.rotation_euler = (PI / 2, 0, PI / 2); tri.scale = (1.2, 7.2, 1.55)
    box((14, 3.0, 0.4), V(O, 0, -3.6, 0.2), plastic('#f0ece4', 0.6), 0.03)
    box((2.0, 0.15, 3.2), V(O, 0, -5.02, 1.8), plastic('#2c3e8f', 0.4), 0.04)
    W['pres_wins'] = []
    for x in (-10, -7.5, 7.5, 10.5) + (): pass
    wl = mat('#ffe7a6', 0.2, emit=2.5)
    for x in (-10.5, -8.0, 8.0):
        for z in (2.0, 5.6): box((1.6, 0.1, 1.8), V(O, x, -4.98, z), wl if (x, z) != (8.0, 2.0) else wl, 0)
    # ventana del cuarto del presidente (x=10.5, z=5.6) con cortinas
    W['pres_win'] = V(O, 10.5, -4.98, 5.6)
    box((1.8, 0.12, 2.0), V(O, 10.5, -4.95, 5.6), mat('#ffd890', 0.2, emit=3.0), 0)
    box((2.1, 0.4, 0.15), V(O, 10.5, -4.8, 4.55), plastic('#ffffff'), 0.04)
    for x in (9.75, 11.25): box((0.35, 0.1, 2.0), V(O, x, -4.9, 5.6), plastic('#c0392b', 0.8), 0.03)
    # enredadera
    rr = random.Random(9)
    box((0.9, 0.12, 5.4), V(O, 8.9, -4.92, 2.7), plastic('#7a4a2a', 0.8), 0.02)
    for i in range(70): ico(0.16 + rr.random() * 0.08, V(O, 8.9 + rr.uniform(-0.55, 0.55), -4.82, rr.uniform(0.1, 5.3)), plastic(rr.choice(['#2fbf4f', '#38e54d', '#1f9e46']), 0.7), 1)
    # reja
    for x in range(-14, 15):
        if abs(x) <= 1: continue
        cyl(0.05, 2.0, V(O, x * 0.5 * 2 / 2, 8, 1.0), plastic('#22252f', 0.3, ), seg=8)
    box((28, 0.12, 0.12), V(O, 0, 8, 1.85), plastic('#22252f', 0.3), 0.02); box((28, 0.12, 0.12), V(O, 0, 8, 0.3), plastic('#22252f', 0.3), 0.02)
    for x in (-1.6, 1.6): box((0.5, 0.5, 2.6), V(O, x, 8, 1.3), plastic('#ffffff'), 0.05); sphere(0.3, V(O, x, 8, 2.9), mat('#fff3c4', 0.3, emit=5.0), 16)
    for x in (-14, -10, 10, 14): bush(O.x + x, O.y + 6.8, c, '#2fae4f')
    # reflectores
    for x in (-9, -3, 3, 9):
        cyl(0.25, 0.35, V(O, x, -1.0, 0.2), plastic('#2b2d42', 0.3), seg=16)
        spot_light(V(O, x, -1.0, 0.4), V(O, x * 0.6, -5, 6.5), '#fff2d6', 2500, 0.9, c)
    point_light(V(O, 10.5, -3.6, 5.8), '#ffcf8a', 120, 0.4, c, 'ventana')
    W['pres_moon'] = sphere(3, V(O, -20, -60, 30), mat('#fff6d8', 0.5, emit=6.0), 24)

def build_press():
    c = SETS['press']; use(c); O = PRESS
    box((16, 10, 0.1), V(O, 0, 0, -0.05), plastic('#5a2b8f', 0.8), 0)
    box((16, 0.2, 6), V(O, 0, 3.2, 3), stripes_mat('#1f3a93', '#2a4bb8', 3, 'X'), 0)
    for i in range(14): text('★', 0.35, V(O, -6.5 + i, 3.05, 4.6 + (i % 2) * 0.6), mat('#ffd23f', 0.3, emit=2.0), 0.03)
    box((1.3, 0.9, 1.25), V(O, 0, 0, 0.62), plastic('#8a5a3a', 0.5), 0.05)
    box((1.45, 1.0, 0.08), V(O, 0, 0, 1.28), plastic('#6b4226', 0.5), 0.03)
    cyl(0.32, 0.03, V(O, 0, -0.46, 0.75), plastic('#ffd23f', 0.3, ), seg=24, rot=(PI / 2, 0, 0))
    text('★', 0.4, V(O, 0, -0.49, 0.72), plastic('#c0392b'), 0.02)
    rr = random.Random(4)
    for i in range(9):
        a = -0.6 + i * 0.15; x = math.sin(a) * 0.45; y = -0.35 - math.cos(a) * 0.1
        st = cyl(0.015, 0.35, V(O, x, y, 1.45), plastic('#2b2d42', 0.3), seg=6); st.rotation_euler = (0.25, -a * 0.5, 0)
        sphere(0.06, V(O, x * 1.05, y - 0.08, 1.63), plastic(['#2b2d42', '#ff3b3b', '#00d1ff', '#ffd23f'][i % 4], 0.4), 10)
    for x in (-2.0, 2.0):
        cyl(0.04, 3.4, V(O, x, 2.6, 1.7), plastic('#ffd23f', 0.2, ), seg=8)
        fl = box((1.3, 0.03, 0.85), V(O, x + 0.66, 2.6, 2.9), stripes_mat('#ff3b3b', '#ffffff', 7, 'Z'), 0)
        box((0.55, 0.035, 0.45), V(O, x + 0.28, 2.59, 3.1), plastic('#1f3a93'), 0)
    area_light(V(O, 0, -4, 4), V(O, 0, 0, 1.5), 3, '#fff4e6', 900, c)
    area_light(V(O, -3, -1, 3), V(O, 0, 0.8, 1.6), 1.5, '#ff9ad5', 200, c)
    area_light(V(O, 3, -1, 3), V(O, 0, 0.8, 1.6), 1.5, '#8ad8ff', 200, c)

def build_tvs():
    c = SETS['tvs']; use(c); O = TVS
    box((40, 20, 0.1), V(O, 0, -4, -0.05), plastic('#9aa3b5', 0.8), 0)
    fm = plastic('#ff7eb6', 0.6)
    box((3, 0.4, 5), V(O, -4.5, 4, 2.5), fm, 0.05); box((3, 0.4, 5), V(O, 4.5, 4, 2.5), fm, 0.05)
    box((6, 0.4, 0.6), V(O, 0, 4, 0.3), fm, 0.05); box((6, 0.4, 1.6), V(O, 0, 4, 4.2), fm, 0.05)
    box((6.4, 0.2, 0.9), V(O, 0, 3.7, 4.2), plastic('#2b2d42', 0.3), 0.05)
    text('TELES Y MÁS', 0.55, V(O, 0, 3.58, 4.2), mat('#5ff7ff', 0.3, emit=5.0), 0.06)
    box((6.4, 6, 3.4), V(O, 0, 8.6, 1.9), plastic('#3a2a5c', 0.8), 0)
    box((5.8, 0.6, 0.08), V(O, 0, 4.7, 1.65), plastic('#ffffff'), 0.02)
    W['tv_mats'] = []
    for r in range(2):
        for k in range(3):
            x = -1.8 + k * 1.8; z = 1.1 + r * 1.35
            box((1.6, 0.4, 1.05), V(O, x, 4.9, z + 0.05), plastic(['#2b2d42', '#ff3b3b', '#7b4dff'][(r + k) % 3], 0.3), 0.06)
            sm = img_mat(os.path.join(HERE, 'tv_pres.png'), alpha=False, emit=1.6, name='tv') if os.path.exists(os.path.join(HERE, 'tv_pres.png')) else mat('#5fa8ff', 0.3, emit=2.0, unique=True)
            plane(1.36, 0.82, V(O, x, 4.68, z + 0.05), sm, c=c)
            W['tv_mats'].append(sm)
    area_light(V(O, 0, -3, 5), V(O, 0, 3, 1.5), 4, '#fff4e6', 600, c)
    point_light(V(O, 0, 5.5, 2.0), '#6fb8ff', 200, 0.5, c)

def build_globe():
    c = SETS['globe']; use(c); O = GLOBE
    box((30, 30, 0.1), V(O, 0, 0, -0.05), plastic('#2a1d5c', 0.6), 0)
    W['globe'] = g = empty('globo', V(O, 0, 0, 3.6))
    m = bpy.data.materials.new('tierra'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 3
    tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.interpolation = 'CONSTANT'
    rp.color_ramp.elements[0].color = hexcol('#1e7bff'); rp.color_ramp.elements[1].position = 0.52; rp.color_ramp.elements[1].color = hexcol('#38e54d')
    e3 = rp.color_ramp.elements.new(0.66); e3.color = hexcol('#ffd23f')
    nt.links.new(nz.outputs['Fac'], rp.inputs[0]); nt.links.new(rp.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.35
    sphere(2.5, (0, 0, 0), m, 64, g)
    torus(2.75, 0.06, V(O, 0, 0, 3.6), plastic('#ffd23f', 0.2, ), rot=(0, 0.4, 0))
    cyl(0.12, 1.2, V(O, 0, 0, 0.6), plastic('#ffd23f', 0.2), seg=16); cyl(1.0, 0.15, V(O, 0, 0, 0.08), plastic('#7b4dff', 0.4), seg=32)
    W['bans'] = []
    rr = random.Random(12)
    red = plastic('#ff2a2a', 0.3); wht = plastic('#ffffff', 0.4)
    for i in range(14):
        lat = rr.uniform(-0.9, 0.9); lon = i * 2 * PI / 14 + rr.uniform(-0.2, 0.2)
        d = Vector((math.cos(lat) * math.cos(lon), math.cos(lat) * math.sin(lon), math.sin(lat)))
        s = empty('ban', d * 2.55, g); s.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        cyl(0.42, 0.04, (0, 0, 0.02), wht, parent=s, seg=24)
        torus(0.38, 0.06, (0, 0, 0.06), red, s)
        box((0.66, 0.1, 0.06), (0, 0, 0.06), red, 0.02, s, rot=(0, 0, PI / 4))
        W['bans'].append(s)
    rr = random.Random(77); sm = mat('#ffffff', 0.5, emit=10.0)
    for i in range(140):
        a = rr.uniform(0, 2 * PI); e = rr.uniform(-0.4, 1.3)
        sphere(0.07, (O.x + math.cos(a) * math.cos(e) * 14, O.y + math.sin(a) * math.cos(e) * 14, 3 + math.sin(e) * 14), sm, 6)
    area_light(V(O, 4, -6, 7), V(O, 0, 0, 3.6), 4, '#ffffff', 1200, c)
    point_light(V(O, -5, 3, 6), '#ff7ad9', 400, 1.0, c)

def build_cliff():
    c = SETS['cliff']; use(c); O = CLIFF
    box((80, 40, 2), V(O, 0, 20, -1), plastic('#6fdc5a', 0.9), 0.05)
    box((80, 4, 50), V(O, 0, 1.5, -26), plastic('#a0673c', 0.9), 0)
    rr = random.Random(21)
    for i in range(40): ico(rr.uniform(0.4, 1.0), V(O, rr.uniform(-30, 30), rr.uniform(-0.3, 0.6), rr.uniform(-3, -0.2)), plastic(rr.choice(['#8a5a3a', '#a0673c', '#7a4a2a']), 0.9), 1)
    box((80, 20, 50), V(O, 0, -24, -25), plastic('#9a6a42', 0.9), 0); box((80, 20, 0.3), V(O, 0, -24, 0.1), plastic('#5ccf4a', 0.9), 0)
    box((80, 20, 0.2), V(O, 0, -9, -40), mat('#1b0f3a', 0.9, emit=0.2), 0)
    for x in (-20, -12, 12, 20): tree(O.x + x, O.y + 10, c, 2.6, 1.3)
    for x in (-18, -8, 8, 18): tree(O.x + x, O.y - 22, c, 2.6, 1.3)
    sign = empty('letrero', V(O, -3.5, 1.2, 0))
    cyl(0.07, 1.4, (0, 0, 0.7), plastic('#7a4a2a'), parent=sign, seg=8); box((1.6, 0.1, 0.6), (0, 0, 1.4), plastic('#c98b52'), 0.03, sign)
    text('BARRANCO', 0.22, (0, -0.06, 1.4), plastic('#3b2a10'), 0.02, parent=sign)
    W['fall_guns'] = [blaster(None, PAL[i % len(PAL)], 0.36, (0, 0, -500), c, 'caida') for i in range(8)]
    W['fall_banana'] = make_banana(c)

# ---------------------------------------------------------------- reparto
def build_cast():
    global C
    C['prota'] = R6('prota', 1.75, '#f1d3bd', '#ff8a00', '#2b59c3', '#ffffff', 'curly', '#5a3720')
    C['hermano'] = R6('hermano', 1.42, '#e0ac7e', '#38e54d', '#5f27cd', '#ff3b3b', 'spiky', '#2a1a10')
    C['vecino'] = R6('vecino', 1.95, '#e8b98f', '#ff3b3b', '#2c3e50', '#6b4226', 'short', '#2a1a10')
    C['abuela'] = R6('abuela', 1.6, '#f1d3bd', '#a35bd6', '#ff7eb6', '#ffffff', 'bun', '#e6e6ee')
    C['chango'] = R6('chango', 1.3, '#8b5a2b', '#8b5a2b', '#8b5a2b', '#6b4226', None)
    C['pres'] = R6('pres', 1.9, '#f1d3bd', '#1f3a93', '#1f3a93', '#111111', 'gray', '#d9d9de')
    C['presPJ'] = R6('presPJ', 1.9, '#f1d3bd', '#8ecbff', '#8ecbff', '#ffffff', 'gray', '#d9d9de')
    C['guard1'] = R6('guard1', 1.95, '#c68c5a', '#1b1b1f', '#1b1b1f', '#111111', 'short', '#111111')
    C['guard2'] = R6('guard2', 1.95, '#f1d3bd', '#1b1b1f', '#1b1b1f', '#111111', 'short', '#3a2414')
    skins = ['#f1d3bd', '#e0ac7e', '#c68c5a', '#8d5a3b', '#f5d0b0']
    hairs = ['curly', 'long', 'bun', 'spiky', 'short', 'long', 'curly']
    hcols = ['#2a1a10', '#5a3720', '#e0a030', '#111111', '#c0392b', '#7b4dff']
    C['crowd'] = []
    for i in range(14):
        n = R6('n%d' % i, 1.62 + (i % 4) * 0.08, skins[i % 5], PAL[i % len(PAL)], PAL[(i + 4) % len(PAL)], '#ffffff' if i % 2 else '#26272b', hairs[i % 7], hcols[i % 6])
        C['crowd'].append(n)
    # accesorios
    def add(ch, key, obj): ch.extras[key] = obj; return obj
    for i, ch in enumerate([C['prota'], C['hermano'], C['vecino'], C['abuela'], C['chango']] + C['crowd']):
        use(ch.c)
        add(ch, 'gun', blaster(ch.hand_r, PAL[(i * 3 + 1) % len(PAL)], 1.0, (0, 0, 0), ch.c))
        add(ch, 'wgun', blaster(ch.hand_r, PAL[(i * 3 + 2) % len(PAL)], 1.0, (0, 0, 0), ch.c, water=True))
        st = empty('chorro', (0, -0.1, -2.55), ch.extras['wgun'], ch.c); add(ch, 'stream', st)
        for k in range(14): sphere(0.2, (0, 0, -k * 0.8), mat('#6fd6ff', 0.05, emit=0.6, alpha=0.8), 10, st, c=ch.c)
    v = C['vecino']; use(v.c)
    add(v, 'gun2', blaster(v.hand_l, '#ffd23f', 1.0, (0, 0, 0), v.c))
    belt = empty('cinto', (0, 0, 0), v.body, v.c); box((2.1, 1.1, 0.3), (0, 0, 2.15), plastic('#6b4226', 0.6), 0.05, belt, c=v.c)
    blaster(belt, '#00d1ff', 0.9, (1.15, -0.1, 2.1), v.c).rotation_euler = (0, 0, 0); add(v, 'gun3', belt)
    hat = empty('sombrero', (0, 0, 0), v.neck, v.c); cyl(1.15, 0.12, (0, 0, 1.25), plastic('#8a5a3a', 0.6), parent=hat, seg=28, c=v.c); cyl(0.7, 0.7, (0, 0, 1.6), plastic('#8a5a3a', 0.6), r2=0.62, parent=hat, seg=24, c=v.c)
    torus(0.68, 0.06, (0, 0, 1.35), plastic('#ff3b3b'), hat, c=v.c); add(v, 'hat', hat)
    a = C['abuela']; use(a.c)
    shawl = box((2.3, 1.25, 0.9), (0, 0.02, 3.6), plastic('#7b4dff', 0.9), 0.2, a.body, c=a.c)
    purse = empty('bolsa', (0, 0, 0), a.hand_l, a.c); box((1.4, 0.9, 1.0), (0, -0.2, -0.5), plastic('#ff3b8f', 0.5), 0.15, purse, c=a.c); torus(0.45, 0.06, (0, -0.2, 0.05), plastic('#ffd23f', 0.2), purse, rot=(PI / 2, 0, 0), arc=0.5, c=a.c).rotation_euler = (PI / 2, 0, 0)
    add(a, 'purse', purse)
    candy = sphere(0.28, (0, -0.3, -0.25), plastic('#ff4fa0', 0.3), 14, a.hand_r, c=a.c); add(a, 'candy', candy)
    h = C['hermano']; use(h.c)
    cap = empty('gorra', (0, 0, 0), h.neck, h.c); box((1.4, 1.35, 0.4), (0, 0.0, 1.3), plastic('#ff3b3b', 0.5), 0.18, cap, c=h.c); box((1.0, 0.8, 0.1), (0, 0.85, 1.15), plastic('#ff3b3b', 0.5), 0.05, cap, c=h.c); add(h, 'cap', cap)
    for j in (h.hip_r, h.hip_l):
        for k in range(3): torus(0.22, 0.05, (0.15 * (k - 1), -0.55, -1.6 + k * 0.05), plastic('#ffd23f', 0.4), j, rot=(0.4 * k, 1.2, 0.6 * k), c=h.c)
    p = C['prota']; use(p.c)
    robe = empty('bata', (0, 0, 0), p.body, p.c); box((2.2, 1.2, 2.6), (0, 0, 2.75), plastic('#8fd3ff', 0.9), 0.2, robe, c=p.c); box((0.5, 1.25, 0.25), (0, 0, 2.3), plastic('#ffffff'), 0.05, robe, c=p.c)
    for k, j in enumerate((p.sh_r, p.sh_l)): add(p, 'robe%d' % k, box((1.1, 1.1, 1.3), (0, 0, -0.6), plastic('#8fd3ff', 0.9), 0.15, j, c=p.c))
    add(p, 'robe', robe)
    gog = empty('goggles', (0, 0, 0), p.neck, p.c)
    for sx in (-0.3, 0.3): cyl(0.24, 0.18, (sx, -0.62, 1.12), mat('#7ff7ff', 0.05, alpha=0.6), parent=gog, rot=(PI / 2, 0, 0), c=p.c); torus(0.24, 0.05, (sx, -0.7, 1.12), plastic('#ff4fa0'), gog, rot=(PI / 2, 0, 0), c=p.c)
    box((1.4, 1.3, 0.14), (0, 0, 1.12), plastic('#ff4fa0', 0.5), 0.05, gog, c=p.c); add(p, 'goggles', gog)
    jar = empty('jarra', (0, 0, 0), p.hand_r, p.c); cyl(0.42, 1.0, (0, -0.25, -0.35), mat('#d8b8ff', 0.05, alpha=0.45), parent=jar, seg=20, c=p.c); cyl(0.38, 0.75, (0, -0.25, -0.45), mat('#a020ff', 0.2, emit=2.5), parent=jar, seg=20, c=p.c); add(p, 'jar', jar)
    glass = empty('vaso', (0, 0, 0), p.hand_r, p.c); cyl(0.28, 0.7, (0, -0.35, -0.2), mat('#e7d4ff', 0.05, alpha=0.4), parent=glass, seg=18, c=p.c); cyl(0.25, 0.55, (0, -0.35, -0.25), mat('#a020ff', 0.2, emit=2.0), parent=glass, seg=18, c=p.c); add(p, 'glass', glass)
    drop = empty('gotero', (0, 0, 0), p.hand_r, p.c); cyl(0.09, 0.9, (0, -0.2, -0.5), mat('#e8fbff', 0.05, alpha=0.5), parent=drop, seg=12, c=p.c); sphere(0.17, (0, -0.2, 0.0), plastic('#ff3b3b'), 12, drop, c=p.c); add(p, 'dropper', drop)
    spoon = empty('cuchara', (0, 0, 0), p.hand_r, p.c); cyl(0.05, 1.4, (0, -0.2, -0.7), plastic('#c0c0c0', 0.2), parent=spoon, seg=8, c=p.c); sphere(0.25, (0, -0.2, -1.45), mat('#c0c0c0', 0.15, 0.9), 14, spoon, scale=(1, 1.3, 0.5), c=p.c); add(p, 'spoon', spoon)
    paddle = empty('cucharon', (0, 0, 0), p.hand_r, p.c); cyl(0.09, 4.6, (0.75, -0.3, -1.6), plastic('#c98b52', 0.5), parent=paddle, seg=10, c=p.c); sphere(0.55, (0.75, -0.3, -3.9), plastic('#c98b52', 0.5), 16, paddle, scale=(1, 0.3, 1.3), c=p.c); add(p, 'paddle', paddle)
    add(p, 'banana', make_banana(p.c, True, p.hand_r)); p.extras['banana'].scale = (2.9,) * 3; p.extras['banana'].location = (0, -0.3, -0.4)
    pil = box((1.8, 1.1, 0.8), (0, -0.8, 3.0), plastic('#ffffff', 0.9), 0.3, p.body, c=p.c); add(p, 'pillow', pil)
    # chango: hocico, orejas, cola, lentes
    ch = C['chango']; use(ch.c)
    mz = cyl(0.5, 0.14, (0, -0.6, 0.52), plastic('#e3c39a', 0.7), parent=ch.neck, rot=(PI / 2, 0, 0), seg=32, c=ch.c); mz.scale = (1.05, 0.9, 1.0); ch.face.scale = (1.1, 1.1, 1.0)
    for sx in (-1, 1): cyl(0.28, 0.12, (sx * 0.72, 0, 0.75), plastic('#e3c39a', 0.7), parent=ch.neck, rot=(0, PI / 2, 0), seg=16, c=ch.c)
    tail = torus(0.9, 0.12, (0, 1.2, 1.6), plastic('#8b5a2b', 0.7), ch.body, rot=(0, PI / 2, 0), arc=0.6, c=ch.c)
    sh = empty('lentes', (0, 0, 0), ch.neck, ch.c)
    for sx in (-0.3, 0.3): box((0.5, 0.06, 0.32), (sx, -0.74, 0.72), plastic('#0d0d12', 0.1), 0.06, sh, c=ch.c)
    box((1.25, 0.05, 0.06), (0, -0.74, 0.84), plastic('#0d0d12', 0.1), 0.01, sh, c=ch.c); add(ch, 'shades', sh)
    add(ch, 'banana', make_banana(ch.c, False, ch.hand_l)); ch.extras['banana'].scale = (3.2,) * 3; ch.extras['banana'].location = (0, -0.3, -0.5)
    pj = C['presPJ']; use(pj.c)
    nc = empty('gorro', (0, 0, 0), pj.neck, pj.c); cyl(0.72, 1.3, (0, 0.15, 1.75), stripes_mat('#ff3b3b', '#ffffff', 6, 'Z'), r2=0.05, parent=nc, seg=20, c=pj.c).rotation_euler = (0.5, 0, 0)
    sphere(0.22, (0, 0.55, 2.35), plastic('#ffffff', 0.9), 12, nc, c=pj.c); add(pj, 'nightcap', nc); pj.on_default = ['nightcap']
    gp = empty('vaso_p', (0, 0, 0), pj.hand_r, pj.c); cyl(0.28, 0.7, (0, -0.35, -0.2), mat('#e7d4ff', 0.05, alpha=0.4), parent=gp, seg=18, c=pj.c); cyl(0.25, 0.3, (0, -0.35, -0.35), mat('#a020ff', 0.2, emit=2.0), parent=gp, seg=18, c=pj.c); add(pj, 'glass_p', gp)
    pr = C['pres']; use(pr.c)
    box((0.35, 0.06, 1.2), (0, -0.53, 3.2), plastic('#e0002a', 0.4), 0.05, pr.body, c=pr.c); box((0.9, 0.06, 0.4), (0, -0.52, 3.85), plastic('#ffffff', 0.5), 0.03, pr.body, c=pr.c)
    box((0.35, 0.06, 1.2), (0, -0.53, 3.2), plastic('#e0002a', 0.4), 0.05, C['presPJ'].body, c=pj.c)
    for g in (C['guard1'], C['guard2']): box((0.25, 0.06, 1.2), (0, -0.53, 3.2), plastic('#111111'), 0.03, g.body, c=g.c); box((0.7, 0.06, 0.4), (0, -0.52, 3.85), plastic('#ffffff', 0.5), 0.03, g.body, c=g.c)
    W['dogs'] = [Dog('perro1', '#c9884d', SETS['pres']), Dog('perro2', '#f2f2f2', SETS['pres'])]

def chars(): return [C[k] for k in ('prota', 'hermano', 'vecino', 'abuela', 'chango', 'pres', 'presPJ', 'guard1', 'guard2')] + C['crowd']

# ---------------------------------------------------------------- estado por fotograma
def reset_frame():
    for ch in chars(): ch.reset()
    return dict(sets=[], night=0.0, sun=None, lightsOff=0.0, tub=0.0, liquid=0.0, flash=None, screen=0.0, search='', lamp=0.0, kidnight=0.0, bans=0.0,
                globe_rot=0.0, falls=[], banana_fall=None, drops=0.0, flies=False, oil=False, blk_p=1.0, blk_h=1.0, bubbles=0.0, tvs=True, moonZ=None)

def apply(P, T):
    sc = W['sc']
    for n, cl in SETS.items():
        h = n not in P['sets']
        if cl.hide_render != h: cl.hide_render = h; cl.hide_viewport = h
    n = P['night']
    hz = lerp3(Vector(hexcol('#bdf0ff')[:3]), Vector(hexcol('#4a3f9a')[:3]), n); zn = lerp3(Vector(hexcol('#3fa9ff')[:3]), Vector(hexcol('#0b0c2e')[:3]), n)
    r = W['world_ramp'].color_ramp; r.elements[0].color = (*hz, 1); r.elements[1].color = (*zn, 1)
    W['world_bg'].inputs['Strength'].default_value = lerp(1.0, 0.85, n)
    if 'globe' in P['sets'] and len(P['sets']) == 1:
        r.elements[0].color = hexcol('#3a1f7a'); r.elements[1].color = hexcol('#0b0730'); W['world_bg'].inputs['Strength'].default_value = 0.6
    W['sun'].data.energy = (P['sun'] if P['sun'] is not None else lerp(4.5, 0.0, n))
    W['moon_l'].data.energy = lerp(0.0, 2.4, n); W['fill'].data.energy = lerp(0.0, 0.9, n)
    W['moon'].location.z = P['moonZ'] if P['moonZ'] is not None else lerp(-20, 55, n)
    for s in W['stars']: s.hide_render = n < 0.5
    on = n > 0.5
    for i, hs in enumerate(W['houses']):
        k = 1.0 if on and (i / len(W['houses'])) >= P['lightsOff'] else 0.0
        set_emit(hs['winmat'], 4.0 * k, '#ffd27a')
    for l in W['lamps']: l.data.energy = 250 if on and P['lightsOff'] < 0.98 else 0
    set_emit(W['lampglow'], 6.0 if on and P['lightsOff'] < 0.98 else 0.0, '#fff3c4')
    set_hidden(W['purse'], not P.get('purse'))
    for ch in chars():
        if 'stream' in ch.on:
            for k, sp in enumerate(ch.extras['stream'].children): sp.location = (0, k * k * 0.035, -(k * 0.8 + (T * 9) % 0.8))
    set_emit(W['neon'], 6.0 if not on or P['lightsOff'] < 0.5 else 0.0)
    # cuarto
    W['kid_lamp'].data.energy = P['lamp'] * 150; W['kid_night'].data.energy = P['kidnight'] * 120
    for i, wm in enumerate(W['back_wins']): set_emit(wm, 3.0 if P['kidnight'] > 0 else 0.0)
    for i, (s, l) in enumerate(W['flashes']):
        k = 0.0
        if P['flash'] is not None: k = max(0.0, 1 - abs(T - PA_T[i] - 0.06) / 0.16)
        s.scale = (0.2 + k * 1.4,) * 3; s.hide_render = k <= 0.01; l.data.energy = k * 4000
    W['kids_moon'].hide_render = P['kidnight'] <= 0
    W['screen_light'].data.energy = P['screen'] * 120; set_emit(W['screen_m'], 0.3 + P['screen'] * 2.2)
    if W['search'].data.body != P['search']: W['search'].data.body = P['search']
    # baño
    tub = P['tub']
    set_color(W['liquid_m'], '#8ef05b' if tub < 0.5 else '#a020ff'); set_emit(W['liquid_m'], tub * 6.0, '#b040ff')
    W['liquid'].hide_render = P['liquid'] <= 0; W['liquid'].location.z = 0.18 + P['liquid'] * 0.32
    W['tub_light'].data.energy = tub * 1200
    for i, b in enumerate(W['bubbles']):
        b.hide_render = P['bubbles'] <= 0
        ph = (T * 0.8 + i / 14) % 1; a = i * 2.4
        b.location = (BATH.x + math.cos(a) * 0.9 * (0.4 + (i % 3) * 0.3), BATH.y + 2.7 + math.sin(a) * 0.4, 0.18 + P['liquid'] * 0.32 + ph * 0.3)
        b.scale = ((1 - ph) * (0.5 + P['bubbles']),) * 3
    W['oil'].hide_render = False; set_emit(W['oil_blink'], 8.0 if (T * 3) % 1 < 0.5 else 0.0)
    for d in W['drops']: d.hide_render = True
    # globo
    W['globe'].rotation_euler.z = P['globe_rot']
    for i, s in enumerate(W['bans']):
        k = ease_out(clamp((P['bans'] * 14 - i) / 1.5)); s.scale = (max(0.001, k),) * 3
    # pistolas que caen
    for g in W['fall_guns']: g.location = (0, 0, -500)
    for (i, pos, rot) in P['falls']:
        g = W['fall_guns'][i]; g.location = pos; g.rotation_euler = rot
    W['fall_banana'].location = P['banana_fall'] if P['banana_fall'] else (0, 0, -500)
    W['blk_p'].scale.y = P['blk_p']; W['blk_h'].scale.y = P['blk_h']
    for ch in chars():
        for k in getattr(ch, 'on_default', []): ch.on.add(k)
        ch.apply(T)

# ---------------------------------------------------------------- ayudas de puesta en escena
def CM(p0, l0, p1, l1, fov=40, e=ease, dof=None, fov1=None):
    return dict(p0=p0, l0=l0, p1=p1, l1=l1, fov=fov, fov1=fov1 or fov, e=e, dof=dof)

def walk_path(ch, a, b, u, t, speed=0.6, z=0.0, pose='walk'):
    x = lerp(a[0], b[0], u); y = lerp(a[1], b[1], u)
    ch.place(x, y, z, face=(b[0] + (b[0] - a[0]) * 10, b[1] + (b[1] - a[1]) * 10)); ch.pose(pose, t * speed)
    return ch

def town_day(P): P['sets'] = ['town']; P['night'] = 0.0
def town_night(P): P['sets'] = ['town']; P['night'] = 1.0

def gun(ch, aim=-1.25, key='gun'): ch.on.add(key); ch.arms(aim, ch.sh_l.rotation_euler.x)

def head(ch): return ch.head_world()

def crowd_walk(P, T, xs, y, dirs, guns=True, water=False):
    for i, (x0, d) in enumerate(zip(xs, dirs)):
        n = C['crowd'][i]; x = x0 + d * T * 1.1
        n.place(x, y + (i % 3) * 0.5 * (1 if y > 0 else -1), face=(x + d * 10, y)); n.pose('walk', T + i)
        if guns: n.on.add('wgun' if water else 'gun'); n.arms(-1.2, n.sh_l.rotation_euler.x)

def throw_arc(p0, t, vy=-2.2, vz=3.0):
    """Trayectoria de algo lanzado al barranco (hacia -Y)."""
    return (p0[0], p0[1] + vy * t, p0[2] + vz * t - 4.9 * t * t)

def edge_pose(ch, x, t_rel, gk='gun', y=CLIFF.y + 0.9):
    """Personaje en la orilla lanza su pistola al barranco a los t_rel=0 s."""
    ch.place(x, y, 0, face=(x, CLIFF.y - 10))
    k = clamp((t_rel + 0.35) / 0.35)
    if t_rel < 0: ch.on.add(gk); ch.arms(lerp(-0.4, -PI * 0.9, ease(k)), ch.sh_l.rotation_euler.x)
    else: ch.arms(lerp(-PI * 0.9, -0.9, ease_out(clamp(t_rel / 0.2))), ch.sh_l.rotation_euler.x)

# ---------------------------------------------------------------- planos
def S(approx, word, sets, setup, cam, desc=''):
    return dict(t=at(word, approx) if word else approx, word=word, sets=sets, setup=setup, cam=cam, desc=desc)

def sh00(P, u, t, T):   # pueblo con todos armados
    town_day(P)
    crowd_walk(P, T, [-14, -10, -6, -2, 2, 6, 10, 14, -18, 18], 4.6, [1, -1, 1, 1, -1, 1, -1, -1, 1, -1])
    for i, n in enumerate(C['crowd'][10:14]): x = -8 + i * 5; n.place(x, -5.0, face=(x + (1 if i % 2 else -1) * 10, -5)); n.pose('walk', T + i); n.on.add('gun'); n.arms(-1.2, 0)
def sh01(P, u, t, T):   # fila a la tienda
    town_day(P)
    for i in range(7):
        n = C['crowd'][i]; x = 1.0 + i * 1.15; y = 5.2
        if i == 0: x, y = lerp(1.0, 0.0, u), lerp(5.2, 7.6, u); n.place(x, y, face=(0, 12)); n.pose('walk', T)
        else: n.place(x, y, face=(x - 10, y)); n.arms(-0.1, 0.0); n.look(0, 0.2 * math.sin(T + i))
        n.expr = 'smile'
def sh02(P, u, t, T):   # entra y mira la pared
    P['sets'] = ['shop']; P['sun'] = 0
    n = C['crowd'][3]; y = lerp(-3.8, 0.6, ease(seg(u, 0, 0.75))); n.place(SHOP.x - 0.3, SHOP.y + y, face=(SHOP.x - 0.3, SHOP.y + 20))
    if u < 0.75: n.pose('walk', t * 0.8)
    n.look(-0.25, 0); n.expr = 'smile'
def sh03(P, u, t, T):   # señala y sale con su pistola
    P['sets'] = ['shop']; P['sun'] = 0; n = C['crowd'][3]
    if u < 0.35: n.place(SHOP.x - 0.3, SHOP.y + 0.6, face=(SHOP.x - 0.3, SHOP.y + 20)); n.arms(0, -PI / 2 - 0.25); n.expr = 'smile'
    else:
        k = seg(u, 0.35, 1.0); walk_path(n, (SHOP.x - 0.3, SHOP.y + 0.6), (SHOP.x + 0.2, SHOP.y - 5.5), k, t); n.on.add('gun'); n.arms(-1.6, n.sh_l.rotation_euler.x); n.expr = 'smile'
def sh04(P, u, t, T):   # vecino presumido
    town_day(P); v = C['vecino']; v.place(13, NF - 1.0, 0.35, face=(13, -10))
    v.on |= {'gun', 'gun2', 'gun3', 'hat'}; v.arms(-1.35 + math.sin(T * 3) * 0.1, -1.35 - math.sin(T * 3) * 0.1); v.spread(0.35, 0.35); v.expr = 'smile'; v.look(-0.12, 0.15 * math.sin(T * 2))
def grandma_rock(P, T, purse=True):
    a = C['abuela']; rx, ry = 1.6, SF + 1.1
    a.place(rx, ry - 0.05, 0.9 + 0.5 * a.f - 2 * a.f, face=(rx, 0)); a.pose('sit')
    rk = math.sin(T * 1.6) * 0.04; W['rocker'].rotation_euler.x = rk; a.root.rotation_euler.x = rk
    if purse: P['purse'] = True; a.arms(-0.95, -0.95)
    return a
def sh05(P, u, t, T):
    town_day(P); a = grandma_rock(P, T); a.expr = 'smile'; a.look(0.35, 0)
def sh06(P, u, t, T):   # dentro de la bolsa (primer plano)
    town_day(P); a = grandma_rock(P, T); a.expr = 'smile'; a.look(0.35, 0)
def kids_day(P): P['sets'] = ['kids']; P['night'] = 0.0; P['sun'] = 3.0; P['lamp'] = 0.6
def kids_night(P, lamp=0.0): P['sets'] = ['kids']; P['night'] = 1.0; P['sun'] = 0.0; P['kidnight'] = 1.0; P['lamp'] = lamp
def bro_floor(T):
    h = C['hermano']; h.place(KIDS.x + 0.6, KIDS.y - 0.3, 0.5 * h.f - 2 * h.f + 0.01, face=(KIDS.x + 0.6, KIDS.y - 10)); h.pose('sit'); h.on.add('cap'); return h
def sh07(P, u, t, T):
    kids_day(P); h = bro_floor(T); h.on.add('gun'); h.arms(-1.1 + math.sin(T * 4) * 0.08, -0.6); h.expr = 'evil'; h.look(0.1, 0.25)
def sh08(P, u, t, T):
    kids_day(P); h = bro_floor(T); h.on.add('gun'); h.arms(-0.6, -PI * 0.92 + math.sin(T * 12) * 0.1); h.spread(0, 0.35); h.expr = 'sad'; h.look(0.3, -0.1)
def monkey_branch(T):
    ch = C['chango']; ch.place(17.6, 7.2, 3.22 + 0.5 * ch.f - 2 * ch.f, face=(18.3, -10)); ch.pose('sit'); return ch
def sh09(P, u, t, T):
    town_day(P); ch = monkey_branch(T); ch.on.add('gun'); ch.arms(-1.4, 0); ch.sh_r.rotation_euler.y = 0.0; ch.extras['gun'].rotation_euler = (0, PI / 2, 0); ch.expr = 'neutral'
def neighbors_below(T, look_up=True, shrug=0.0):
    pts = [(15.6, 5.0), (17.0, 4.6), (18.6, 4.8), (20.0, 5.2)]
    out = []
    for i, (x, y) in enumerate(pts):
        n = C['crowd'][i + 4]; n.place(x, y, face=(17.6, 7.2)); n.expr = 'scared' if look_up else 'neutral'
        if look_up: n.look(-0.55, 0)
        if shrug: n.pose('shrug', 0, shrug)
        out.append(n)
    return out
def sh10(P, u, t, T):
    town_day(P); ch = monkey_branch(T); ch.on.add('gun'); ch.arms(-0.4, lerp(-0.3, -PI * 0.85, ease(seg(u, 0.1, 0.45))) if u < 0.6 else -0.3); ch.extras['gun'].rotation_euler = (0, PI / 2, 0)
    if u > 0.45: ch.on.add('shades')
    ch.expr = 'neutral'; neighbors_below(T)
def sh11(P, u, t, T):
    town_day(P); ns = neighbors_below(T, False, ease(seg(u, 0.35, 0.6)) * (1 if u < 0.9 else 1))
    for i, n in enumerate(ns): n.look(0, (0.6 if i % 2 else -0.6) * ease(seg(u, 0, 0.3))); n.expr = 'neutral' if u < 0.35 else 'sad'
    ch = monkey_branch(T); ch.on |= {'gun', 'shades'}; ch.arms(-0.4, -0.3)
def sh12(P, u, t, T):   # anochece
    P['sets'] = ['town']; P['night'] = ease(u); P['moonZ'] = lerp(-10, 40, ease(u))
def prota_bed(P, sit=0.0, cover=1.0):
    p = C['prota']; bx, by = KIDS.x - 1.0, KIDS.y + 2.7
    if sit <= 0: p.lie(bx, by - 1.05, 0.62, yaw=0); P['blk_p'] = cover
    else:
        p.place(bx, by + 0.6, 0.645 + 0.5 * p.f - 2 * p.f, face=(bx, by - 10)); p.pose('sit')
        P['blk_p'] = 0.6
    return p
def sh13(P, u, t, T):
    kids_night(P); p = prota_bed(P); p.expr = 'scared'; p.no_blink = True; p.look(0, 0)
def sh14(P, u, t, T):
    kids_night(P); P['flash'] = True; p = prota_bed(P); p.expr = 'scared'
def sh15(P, u, t, T):   # vecinos asomados, desvelados
    town_night(P)
    for i, (x, k) in enumerate(((-28.4, 0), (-23.6, 1), (-15.4, 2), (-10.6, 3), (10.6, 4), (15.4, 5))):
        n = C['crowd'][k]; n.place(x, NF - 0.22, 1.25 - 2 * n.f + 0.06, face=(x, -10)); n.root.rotation_euler.x = 0.15; n.hide_legs = True
        n.expr = 'sleepy' if i % 2 else 'angry'; n.arms(-0.7, -0.7); n.look(0.0, 0.2 * math.sin(T * 2 + i))
def sh16(P, u, t, T):
    kids_night(P); s = ease(seg(u, 0.05, 0.4)); p = prota_bed(P, sit=1.0); P['blk_p'] = lerp(1.0, 0.35, s); p.expr = 'angry'; p.arms(lerp(-0.6, -0.2, s), lerp(-0.6, -0.2, s))
def sh17(P, u, t, T):
    kids_night(P); p = C['prota']; p.place(KIDS.x - 1.0, KIDS.y + 2.6, 0.66, face=(KIDS.x - 1.0, KIDS.y - 10)); P['blk_p'] = 0.35
    p.arms(-0.3, -PI * 0.62); p.spread(0, -0.55); p.expr = 'determined'; p.look(-0.1, 0)
def sh18(P, u, t, T):
    kids_night(P); p = C['prota']; walk_path(p, (KIDS.x + 0.6, KIDS.y + 2.2), (KIDS.x + 1.7, KIDS.y - 1.4), u, t, pose='sneak'); p.expr = 'determined'
    h = C['hermano']; h.lie(KIDS.x + 2.7, KIDS.y + 1.65, 0.62, yaw=0); h.expr = 'sleepy'; P['blk_h'] = 1.0
def sh19(P, u, t, T):
    kids_night(P); P['screen'] = 1.0; p = C['prota']; p.place(KIDS.x + 2.6, KIDS.y - 2.45, 0.54 + 0.5 * p.f - 2 * p.f, face=(KIDS.x + 2.6, KIDS.y - 10)); p.pose('sit'); p.arms(-1.25, -1.25); p.expr = 'determined'
def sh20(P, u, t, T):
    kids_night(P); P['screen'] = 1.0; full = 'poción de convencimiento'; n = int(len(full) * clamp(u * 1.25)); P['search'] = full[:n] + ('|' if (T * 3) % 1 < 0.5 else '')
def bath(P, liquid=0.0, tub=0.0): P['sets'] = ['bath']; P['night'] = 1.0; P['sun'] = 0.0; P['liquid'] = liquid; P['tub'] = tub
def prota_bath(T):
    p = C['prota']; p.place(BATH.x, BATH.y + 1.25, face=(BATH.x, BATH.y + 10)); p.on |= {'robe', 'robe0', 'robe1', 'goggles'}; return p
def sh21(P, u, t, T):
    bath(P); p = prota_bath(T); w = math.sin(T * 14) * 0.15; p.arms(-1.2 + w, -1.2 - w); p.spread(-0.35, -0.35); p.expr = 'evil'; p.root.rotation_euler.z = PI
    p.place(BATH.x, BATH.y + 1.25, face=(BATH.x, BATH.y - 10)); p.on |= {'robe', 'robe0', 'robe1', 'goggles'}
def sh22(P, u, t, T):
    bath(P, 0.15); p = prota_bath(T); p.on.add('dropper'); p.arms(-1.25, -0.2); p.expr = 'determined'; p.look(0.3, 0)
    bpy.context.view_layer.update()
    tip = p.extras['dropper'].matrix_world @ Vector((0, -0.2, -0.95))
    for i, d in enumerate(W['drops']):
        ph = (u * 3 - i) % 3
        if 0 <= u * 3 - i < 1: f = u * 3 - i; d.hide_render = False; d.location = (tip.x, tip.y, tip.z - f * f * (tip.z - 0.4))
    P['_drops'] = True
def sh23(P, u, t, T):
    bath(P, 0.3); p = prota_bath(T)
    if u < 0.45: p.on.add('spoon'); p.arms(-1.4, -0.2); p.expr = 'determined'
    else:
        k = seg(u, 0.45, 0.6); p.arms(lerp(-PI * 0.8, -1.0, k), -0.2); p.expr = 'smile'
        if u < 0.55: p.on.add('banana')
        else:
            f = seg(u, 0.55, 1.0); P['flies'] = True
            P['banana_bath'] = (BATH.x + 0.1, lerp(BATH.y + 1.6, BATH.y + 2.7, f), 1.9 - 1.5 * f * f + 0.6 * f)
def sh24(P, u, t, T):
    bath(P, 0.75, 0.15); P['bubbles'] = 0.6; p = prota_bath(T); p.on.add('paddle'); a = T * 5; p.arms(-1.0 + math.sin(a) * 0.3, -1.0 - math.sin(a) * 0.3); p.expr = 'determined'
def sh25(P, u, t, T):
    bath(P, 0.85, lerp(0.2, 1.0, ease(seg(u, 0, 0.4)))); P['bubbles'] = 1.0; p = prota_bath(T); p.arms(-0.6, -0.6); p.expr = 'evil'; p.look(0.25, 0)
def sh26(P, u, t, T):   # sale por la ventana
    town_night(P); p = C['prota']; wx = -15.4
    if u < 0.3: p.place(wx, SF + 0.25, lerp(0.9, 1.0, u / 0.3), face=(wx, 10)); p.arms(-1.0, -0.8)
    elif u < 0.45: k = seg(u, 0.3, 0.45); p.place(wx, SF + 0.25 + k * 0.6, lerp(1.0, 0.0, k * k), face=(wx + 5, 10)); p.arms(-0.8, -0.8)
    else: walk_path(p, (wx, SF + 0.85), (wx + 4.5, SF + 1.6), seg(u, 0.45, 1.0), t, pose='sneak')
    p.on.add('jar'); p.arms(-1.0, p.sh_l.rotation_euler.x); p.expr = 'evil'
def pres_night(P): P['sets'] = ['pres']; P['night'] = 1.0; P['sun'] = 0.0
def sh27(P, u, t, T): pres_night(P)
def guards_dogs(T):
    for g, x in ((C['guard1'], -2.3), (C['guard2'], 2.3)):
        g.place(PRES.x + x, PRES.y + 7.2, face=(PRES.x + x, PRES.y + 20)); g.expr = 'sleepy'; g.look(0.25 + math.sin(T * 1.5) * 0.04, 0); g.arms(-0.05, -0.05)
    W['dogs'][0].place(PRES.x + 5.2, PRES.y + 2.0, 0.6, T); W['dogs'][1].place(PRES.x + 6.6, PRES.y + 1.6, -0.4, T + 1.3)
def sh28(P, u, t, T):
    pres_night(P); guards_dogs(T); p = C['prota']
    walk_path(p, (PRES.x - 4.5, PRES.y + 6.2), (PRES.x + 7.6, PRES.y - 1.5), u, t, pose='sneak'); p.on.add('jar'); p.arms(-1.0, -1.0); p.expr = 'determined'
def at_vine(p, z):
    p.place(PRES.x + 8.9, PRES.y - 4.45, z, face=(PRES.x + 8.9, PRES.y - 20))
def sh29(P, u, t, T):
    pres_night(P); guards_dogs(T); p = C['prota']; at_vine(p, lerp(0.0, 3.6, ease(u))); p.pose('climb', t); p.on.add('jar'); p.expr = 'determined'
def window_scene(P, T, pres_out=1.0):
    pres_night(P); p = C['prota']; p.place(PRES.x + 9.35, PRES.y - 4.4, 3.65, face=(PRES.x + 10.5, PRES.y - 4.3)); p.legs(-0.2, 0.3)
    pj = C['presPJ']; pj.place(PRES.x + 10.5, PRES.y - 4.72, 4.62 - 2 * pj.f - (1 - pres_out) * 1.2, face=(PRES.x + 10.5, PRES.y + 10)); pj.root.rotation_euler.x = 0.18 * pres_out; pj.hide_legs = True
    pj.arms(-0.8, -0.8); return p, pj
def sh30(P, u, t, T):
    p, pj = window_scene(P, T, ease(seg(u, 0.4, 0.8)))
    if u < 0.4: p.arms(-0.3, -PI * 0.6 + abs(math.sin(t * 16)) * 0.25)
    p.expr = 'smile'; pj.expr = 'sleepy' if u < 0.75 else 'neutral'; pj.look(0, -0.5)
def sh31(P, u, t, T):
    p, pj = window_scene(P, T); p.on.add('glass'); p.arms(-0.3, -1.45); p.expr = 'smile'; pj.expr = 'neutral'; pj.look(0.15, -0.6)
def sh32(P, u, t, T):
    p, pj = window_scene(P, T); pj.expr = 'smile'
    k = ease(seg(u, 0.1, 0.5)); pj.arms(-0.8, lerp(-1.3, -PI * 0.92, k)); pj.look(-0.5 * k, 0)
    if u < 0.12: p.on.add('glass'); p.arms(-0.3, -1.45)
    else: pj.on.add('glass_p')
def sh33(P, u, t, T):
    p, pj = window_scene(P, T); pj.expr = 'spiral'; pj.look(0, -0.2 + math.sin(T * 6) * 0.08, math.sin(T * 5) * 0.12)
def sh34(P, u, t, T):
    p, pj = window_scene(P, T); pj.expr = 'spiral'; p.arms(-0.3, -PI * 0.78); p.spread(0, -0.4); p.expr = 'evil'; p.look(0, 0.3)
    pj.look(0, -0.5 + math.sin(T * 6) * 0.05)
def sh35(P, u, t, T):
    p, pj = window_scene(P, T); pj.expr = 'spiral'; pj.look(0.22 * (0.5 + 0.5 * math.sin(T * 8)), -0.15); p.expr = 'evil'
def press(P, T, fist=0.0):
    P['sets'] = ['press']; P['night'] = 0.0; P['sun'] = 0.0
    pr = C['pres']; pr.place(PRESS.x, PRESS.y + 0.85, face=(PRESS.x, PRESS.y - 10)); pr.arms(-0.9, -0.9); pr.expr = 'neutral'; return pr
def sh36(P, u, t, T): pr = press(P, T); pr.look(0, 0.1 * math.sin(T * 1.5))
def sh37(P, u, t, T):
    P['sets'] = ['tvs']; P['night'] = 0.0
    for i in range(6):
        n = C['crowd'][i + 6]; x = TVS.x - 3.4 + i * 1.35; n.place(x, TVS.y + 2.2 - (i % 2) * 0.6, face=(x, TVS.y + 10)); n.expr = 'scared'; n.no_blink = True
def sh38(P, u, t, T):
    pr = press(P, T); k = abs(math.sin(t * 7)); pr.arms(-0.9, -1.6 + k * 0.6); pr.expr = 'spiral' if (T * 2) % 1 < 0.5 else 'angry'
def sh39(P, u, t, T):
    P['sets'] = ['globe']; P['night'] = 1.0; P['sun'] = 0.0; P['globe_rot'] = T * 0.9; P['bans'] = u * 1.15
def cliff(P): P['sets'] = ['cliff']; P['night'] = 0.0
def sh40(P, u, t, T):
    cliff(P)
    for i, n in enumerate(C['crowd']):
        y = CLIFF.y + 3 + i * 1.3 - u * 1.6; x = CLIFF.x + math.sin(i * 0.9) * 0.6
        n.place(x, y, face=(x, CLIFF.y - 10)); n.pose('walk', T + i, 0.6); n.on.add('gun'); n.arms(-0.3, n.sh_l.rotation_euler.x); n.expr = 'sad'
def sh41(P, u, t, T):
    cliff(P); v = C['vecino']; v.on.add('hat'); tr = t - 0.35
    edge_pose(v, CLIFF.x, tr, 'gun'); v.expr = 'sad'
    if tr < 0: v.on |= {'gun2', 'gun3'}
    else:
        hp = (CLIFF.x - 0.45, CLIFF.y + 0.4, 2.0)
        P['falls'] = [(k, throw_arc((hp[0] + (k - 1) * 0.45, hp[1], hp[2]), tr - k * 0.06), (tr * 7 + k, tr * 5, k)) for k in range(3) if tr - k * 0.06 > 0]
        if tr > 0.5: v.arms(-0.5 + math.sin(T * 18) * 0.25, -0.5 - math.sin(T * 18) * 0.25)
def sh42(P, u, t, T):
    cliff(P); a = C['abuela']; tr = t - 0.4; edge_pose(a, CLIFF.x + 1.5, tr, 'gun'); a.expr = 'smile'
    if tr > 0:
        hp = (CLIFF.x + 1.05, CLIFF.y + 0.4, 1.7); P['falls'] = [(3, throw_arc(hp, tr), (tr * 6, tr * 4, 0))]
        if tr > 0.5: a.on.add('candy'); a.arms(-PI * 0.75, -0.3); a.look(-0.1, 0)
def sh43(P, u, t, T):
    cliff(P); h = C['hermano']; h.on.add('cap'); tr = t - 0.3
    if tr < 0.35: edge_pose(h, CLIFF.x - 1.2, tr, 'gun'); h.expr = 'smile'
    else:
        k = seg(tr, 0.35, 0.65); h.place(CLIFF.x - 1.2, CLIFF.y + 0.9 + k * 0.4, 0, face=(CLIFF.x - 1.2, CLIFF.y - 10)); h.pose('sit', 0, 1); h.root.location.z = lerp(0, -2 * h.f + 0.5 * h.f, ease_in(k)); h.root.rotation_euler.x = -0.3 * k
        h.arms(-PI * 0.6, -PI * 0.7); h.expr = 'scared'
    if tr > 0: hp = (CLIFF.x - 1.6, CLIFF.y + 0.4, 1.5); P['falls'] = [(4, throw_arc(hp, tr), (tr * 6, tr * 3, 0))]
def monkey_edge(T):
    ch = C['chango']; ch.place(CLIFF.x + 3.0, CLIFF.y + 0.9, face=(CLIFF.x + 3.0, CLIFF.y - 10)); ch.on.add('shades'); return ch
def sh44(P, u, t, T):
    cliff(P); ch = C['chango']; tr = t - 0.85
    if u < 0.45: walk_path(ch, (CLIFF.x + 3.0, CLIFF.y + 3.5), (CLIFF.x + 3.0, CLIFF.y + 0.9), seg(u, 0, 0.45), t); ch.on |= {'shades', 'gun'}; ch.arms(-1.2, -0.2)
    else:
        monkey_edge(T);
        if tr < 0: ch.on.add('gun'); ch.arms(-1.3, -0.2); ch.look(0.35, 0)
        else: edge_pose(ch, CLIFF.x + 3.0, tr - 0.0, 'gun'); ch.on.add('shades'); P['falls'] = [(5, throw_arc((CLIFF.x + 2.7, CLIFF.y + 0.4, 1.4), tr), (tr * 6, tr * 4, 0))]
    ch.expr = 'neutral'
def sh45(P, u, t, T):
    cliff(P); ch = monkey_edge(T); ch.expr = 'neutral'
    if u < 0.55: ch.on.add('banana'); ch.arms(-0.2, -1.4); ch.look(0.25, 0.25 * math.sin(T * 2)); ch.spread(0, 0.1)
    else:
        tr = (u - 0.55) * 1.5; ch.arms(-0.2, lerp(-PI * 0.9, -0.8, seg(tr, 0, 0.25)))
        P['banana_fall'] = throw_arc((CLIFF.x + 3.3, CLIFF.y + 0.4, 1.6), tr)
def sh46(P, u, t, T):
    cliff(P)
    for i, ch in enumerate([C['vecino'], C['abuela'], C['hermano']] + C['crowd'][:9]):
        x = CLIFF.x - 5 + i * 0.85 - (2.5 if i > 3 else 0) * 0; y = CLIFF.y + 1.6 + (i % 2) * 0.9
        ch.place(x, y, face=(CLIFF.x + 3.0, CLIFF.y + 0.9)); ch.expr = 'neutral' if u < 0.4 else 'smile'
        if u > 0.4: ch.pose('clap', T + i)
    C['vecino'].on.add('hat'); C['hermano'].on.add('cap')
    ch = monkey_edge(T); ch.expr = 'neutral'
def sh47(P, u, t, T):
    town_night(P); P['lightsOff'] = clamp(u * 1.15)
def sh48(P, u, t, T):
    kids_night(P); p = prota_bed(P); p.expr = 'sleepy'; p.on.add('pillow'); p.arms(-1.4, -1.4)
    h = C['hermano']; h.lie(KIDS.x + 2.7, KIDS.y + 1.65, 0.62, yaw=0); h.expr = 'sleepy'; h.look(0, 0, 0)
def sh49(P, u, t, T):   # final con pistolas de agua
    town_day(P)
    a = C['abuela']; a.place(-0.6, 0.2, face=(1.5, -2)); a.on.add('wgun'); a.arms(-1.3, -0.4); a.expr = 'smile'
    ch = C['chango']; ch.place(0.9, -0.3, face=(-2, -2)); ch.on.add('wgun'); ch.arms(-1.3, -0.3); ch.expr = 'smile'
    for i, n in enumerate(C['crowd'][:12]):
        ang = i * 2 * PI / 12; x, y = math.cos(ang) * 4.2, math.sin(ang) * 3.2
        n.place(x, y, face=(0, 0)); n.on |= {'wgun', 'stream'}; n.arms(-1.35 + math.sin(T * 4 + i) * 0.12, -0.3); n.expr = 'smile'; n.pose('walk', T * 0.4 + i, 0.3); n.arms(-1.35, n.sh_l.rotation_euler.x)
    for ch2 in (a, ch): ch2.on.add('stream')

SHOTS = [
    S(0.0, None, ['town'], sh00, CM((-22, -2.6, 4.5), (-12, 6, 1.6), (-8, -2.6, 4.5), (2, 6, 1.6), 50), 'Pueblo de día: todos caminan con su pistola'),
    S(1.5, 'pistola', ['town'], sh01, CM((3.0, -3.5, 5.6), (0, NF, 4.6), (3.0, -3.0, 2.4), (0.8, NF, 1.6), 42), 'Tienda de pistolas con letrero luminoso y fila'),
    S(3.0, 'entras', ['shop'], sh02, CM(V(SHOP, 1.6, -4.4, 1.8), V(SHOP, -0.3, 1.5, 1.4), V(SHOP, 1.2, -2.2, 1.7), V(SHOP, -0.4, 4.8, 1.6), 46), 'Entra y mira la pared llena de pistolas'),
    S(4.5, 'la', ['shop'], sh03, None, 'Señala y sale con su pistola'),
    S(5.9, 'mi', ['town'], sh04, CM((13.4, NF - 4.3, 1.9), (13, NF - 1.0, 1.75), (13.6, NF - 7.2, 2.0), (13, NF - 1.0, 1.6), 40), 'Vecino presumido con tres pistolas'),
    S(7.4, 'abuela', ['town'], sh05, CM((1.2, SF + 5.2, 1.6), (1.6, SF + 1.1, 1.2), (1.5, SF + 3.2, 1.3), (1.6, SF + 1.0, 0.95), 40), 'La abuela en su mecedora abre su bolsa'),
    S(8.9, 'junto', ['town'], sh06, None, 'Dentro de la bolsa: dulces y una pistola'),
    S(10.4, 'mi', ['kids'], sh07, CM(V(KIDS, 0.9, -1.5, 0.9), V(KIDS, 0.6, -0.4, 0.75), V(KIDS, 1.3, -2.9, 1.4), V(KIDS, 0.6, -0.3, 0.6), 44), 'El hermanito travieso con su pistola'),
    S(11.9, 'una', ['kids'], sh08, None, 'Agujetas hechas nudo; se rasca la cabeza'),
    S(13.4, 'las', ['town'], sh09, None, 'El chango en la rama con la pistola de lado'),
    S(14.9, 'vecino', ['town'], sh10, CM((17.6, -0.5, 1.5), (17.8, 5.0, 1.5), (17.6, -0.5, 2.6), (17.6, 7.2, 3.9), 42), 'Se pone lentes oscuros; los vecinos lo miran'),
    S(16.3, 'sabe', ['town'], sh11, CM((14.6, -1.6, 2.3), (15.8, 5.0, 1.4), (20.8, -1.6, 2.3), (19.8, 5.0, 1.4), 46), 'Los vecinos se encogen de hombros'),
    S(17.8, 'hay', ['town'], sh12, CM((-4, -3.0, 1.8), (-4, 8, 3.0), (-4, -3.0, 2.0), (-14, 60, 32), 52), 'Anochece y sale la luna'),
    S(19.3, 'cuando', ['kids'], sh13, None, 'Acostado, tapado hasta la nariz, ojos bien abiertos'),
    S(20.8, 'pa', ['kids'], sh14, CM(V(KIDS, -0.2, 0.2, 1.6), V(KIDS, -1.0, 4.1, 1.9), V(KIDS, -0.6, 2.4, 1.8), V(KIDS, -1.0, 6.0, 2.4), 44, e=ease_out), 'Destellos de colores por la ventana'),
    S(22.3, 'en', ['town'], sh15, CM((-28.4, 5.6, 2.3), (-28.4, NF, 2.15), (-10.6, 5.6, 2.3), (-10.6, NF, 2.15), 46, e=lambda u: u), 'Vecinos desvelados asomados por las ventanas'),
    S(23.8, 'tenía', ['kids'], sh16, None, 'Se sienta en la cama, decidido'),
    S(25.3, 'ese', ['kids'], sh17, CM(V(KIDS, -0.6, -0.4, 0.9), V(KIDS, -1.0, 2.2, 1.0), V(KIDS, -0.6, -0.6, 1.5), V(KIDS, -1.0, 2.2, 2.1), 44), 'Parado en la cama, se señala; la luna detrás'),
    S(26.7, 'una', ['kids'], sh18, None, 'De puntitas junto al hermanito dormido'),
    S(28.2, 'me', ['kids'], sh19, None, 'Frente a la compu, luz azul en la cara'),
    S(29.7, 'busqué', ['kids'], sh20, CM(V(KIDS, 2.6, -2.0, 1.45), V(KIDS, 2.6, -3.66, 1.38), V(KIDS, 2.6, -2.35, 1.43), V(KIDS, 2.6, -3.66, 1.42), 40), 'El buscador escribe poción de convencimiento'),
    S(31.2, 'de', ['bath'], sh21, CM(V(BATH, 0.4, -0.2, 1.6), V(BATH, 0, 1.25, 1.45), V(BATH, 1.4, -1.8, 2.0), V(BATH, 0, 1.6, 1.0), 44), 'En el baño con bata y goggles frente a la tina'),
    S(32.7, 'de', ['bath'], sh22, None, 'Tres gotas de baba de caracol'),
    S(34.2, 'aceite', ['bath'], sh23, None, 'Aceite de direccionales y plátano podrido'),
    S(35.6, 'podrido', ['bath'], sh24, None, 'Revuelve la tina con una cuchara gigante'),
    S(37.1, 'hasta', ['bath'], sh25, None, 'La tina brilla morada; sonrisa malvada'),
    S(38.6, 'me', ['town'], sh26, None, 'Sale por su ventana con la jarra morada'),
    S(40.1, 'del', ['pres'], sh27, CM(V(PRES, 0, 16, 1.2), V(PRES, 0, 8, 1.5), V(PRES, 0, 18, 2.0), V(PRES, 0, -6, 10.5), 50), 'La casa del presidente con reflectores'),
    S(41.6, 'pasé', ['pres'], sh28, None, 'Pasa detrás de los guardias y junto a los perros'),
    S(43.1, 'llegué', ['pres'], sh29, None, 'Trepa por la enredadera'),
    S(44.6, 'cuarto', ['pres'], sh30, CM(V(PRES, 10.0, 0.5, 4.9), V(PRES, 9.9, -4.6, 5.0), V(PRES, 10.0, -1.6, 5.0), V(PRES, 9.9, -4.6, 5.05), 42), 'Toca la ventana; se asoma el presidente'),
    S(46.0, 'señor', ['pres'], sh31, None, 'Le ofrece un vaso morado'),
    S(47.5, 'gratis', ['pres'], sh32, None, 'Se lo toma de un trago'),
    S(49.0, 'sus', ['pres'], sh33, None, 'Ojos en espiral'),
    S(50.5, 'le', ['pres'], sh34, None, 'Le susurra al oído'),
    S(52.0, 'prohíba', ['pres'], sh35, None, 'Asiente hipnotizado'),
    S(53.5, 'el', ['press'], sh36, CM(V(PRESS, 0, -6.5, 2.0), V(PRESS, 0, 0.8, 1.9), V(PRESS, 0, -3.4, 2.0), V(PRESS, 0, 0.8, 2.0), 40), 'El presidente en el podio'),
    S(55.0, 'las', ['tvs'], sh37, CM(V(TVS, -3.0, -0.6, 2.0), V(TVS, -2.2, 4.7, 1.8), V(TVS, 3.0, -0.6, 2.0), V(TVS, 2.2, 4.7, 1.8), 42), 'Teles en el aparador; gente boquiabierta'),
    S(56.4, 'que', ['press'], sh38, None, 'Golpea el podio con el puño'),
    S(57.9, 'en', ['globe'], sh39, CM(V(GLOBE, 0, -9, 4.4), V(GLOBE, 0, 0, 3.6), V(GLOBE, 2.5, -8.2, 4.2), V(GLOBE, 0, 0, 3.6), 42), 'Globo con letreros de prohibido'),
    S(59.4, 'que', ['cliff'], sh40, CM(V(CLIFF, 6.5, 10.0, 2.2), V(CLIFF, 0, 10.0, 1.2), V(CLIFF, 6.5, 2.5, 2.4), V(CLIFF, 0, 0.5, 0.8), 44), 'Fila larguísima hacia el barranco'),
    S(60.9, 'barranco', ['cliff'], sh41, None, 'El vecino avienta sus tres pistolas'),
    S(62.4, 'mi', ['cliff'], sh42, CM(V(CLIFF, 2.2, -2.2, 1.6), V(CLIFF, 1.5, 0.9, 1.2), V(CLIFF, 3.0, -3.8, 2.0), V(CLIFF, 1.5, 0.9, 1.1), 44), 'La abuela avienta la suya y se come un dulce'),
    S(63.9, 'mi', ['cliff'], sh43, CM(V(CLIFF, -0.6, -3.6, 1.5), V(CLIFF, -1.2, 1.0, 0.8), V(CLIFF, -0.9, -1.9, 1.2), V(CLIFF, -1.2, 1.1, 0.6), 44, e=ease_out), 'El hermanito avienta la suya y se cae sentado'),
    S(65.4, 'hasta', ['cliff'], sh44, None, 'El chango avienta su pistola muy serio'),
    S(66.8, 'suya', ['cliff'], sh45, None, 'El chango piensa y avienta su plátano'),
    S(68.3, 'por', ['cliff'], sh46, CM(V(CLIFF, -4.5, -5.0, 2.4), V(CLIFF, -2.5, 1.8, 1.2), V(CLIFF, 1.5, -5.0, 2.4), V(CLIFF, 1.5, 1.8, 1.2), 48), 'Todos miran al chango y aplauden'),
    S(69.8, 'por', ['town'], sh47, CM((0, -14, 8), (0, 6, 2.5), (0, -30, 18), (0, 4, 2.0), 50), 'El pueblo apaga sus luces una por una'),
    S(71.3, 'durmió', ['kids'], sh48, CM(V(KIDS, 0.8, -1.2, 2.6), V(KIDS, -0.6, 4.0, 2.2), V(KIDS, 0.8, -1.6, 2.2), V(KIDS, 0.8, 2.2, 0.6), 46), 'Duermen tranquilos'),
    S(72.8, 'todos', ['town'], sh49, CM((0, -6.0, 1.5), (0, 0, 1.4), (0, -6.2, 1.3), (0, 0, 9.0), 52, e=lambda u: ease(seg(u, 0.5, 1.0))), 'Guerra de pistolas de agua a plena luz del día'),
]

# cámaras dinámicas
def dyn(fn): return dict(dyn=fn)
def _hd(n): return C[n].head_world()
SHOTS[3]['cam'] = dyn(lambda u, P: (lerp3(V(SHOP, 3.4, -0.2, 1.6), V(SHOP, 3.0, -4.0, 1.6), ease(u)), _hd_off(C['crowd'][3], (0, 0, -0.35)), 44))
def _hd_off(ch, off): return ch.head_world() + Vector(off)
SHOTS[6]['cam'] = dyn(lambda u, P: (_purse_pt(Vector((0.05, 0.35, lerp(0.75, 0.6, ease(u))))), _purse_pt(Vector((0, 0, lerp(0.2, 0.05, u)))), 40))
def _purse_pt(off):
    p = W['purse'].location
    return p + off
SHOTS[8]['cam'] = dyn(lambda u, P: (Vector(V(KIDS, 0.6, -1.7, lerp(0.35, 1.1, ease(u)))), Vector(V(KIDS, 0.6, -0.4, lerp(0.15, 1.05, ease(u)))), 40))
SHOTS[9]['cam'] = dyn(lambda u, P: (lerp3(_hd(  'chango') + Vector((0.4, -4.2, -0.3)), _hd('chango') + Vector((0.1, -1.5, -0.05)), ease_out(min(1, u * 1.6))), _hd('chango') + Vector((0, 0, -0.15)), 40))
SHOTS[13]['cam'] = dyn(lambda u, P: (_hd('prota') + Vector((0.15, lerp(-0.9, -0.55, ease(u)), lerp(1.1, 0.75, ease(u)))), _hd('prota'), 44, 3.0))
SHOTS[16]['cam'] = dyn(lambda u, P: (_hd('prota') + Vector((0.4, lerp(-2.0, -1.2, ease(u)), 0.05)), _hd('prota') + Vector((0, 0, -0.1)), 44, 3.0))
SHOTS[18]['cam'] = dyn(lambda u, P: (C['prota'].root.location + Vector((-0.6, 1.9, 1.5)), C['prota'].root.location + Vector((0.3, -1.0, 0.8)), 50))
SHOTS[19]['cam'] = dyn(lambda u, P: (_hd('prota') + Vector((0.25, lerp(-1.2, -0.75, ease(u)), 0.0)), _hd('prota'), 42, 3.0))
SHOTS[22]['cam'] = dyn(lambda u, P: (Vector(V(BATH, 0.9, 3.15, lerp(1.9, 1.7, ease(u)))), Vector(V(BATH, -0.1, 1.6, lerp(1.4, 0.8, ease(u)))), 46))
SHOTS[23]['cam'] = dyn(lambda u, P: (Vector(V(BATH, 1.0, 3.2, 1.9)), Vector(V(BATH, lerp(0.1, 0.0, u), lerp(1.3, 2.6, ease(u)), lerp(1.6, 0.5, ease(u)))), 46))
SHOTS[24]['cam'] = dyn(lambda u, P: (Vector((BATH.x + math.sin(1.1 + u * 0.9) * 2.3, BATH.y + 1.25 + math.cos(1.1 + u * 0.9) * 2.3, 1.9)), Vector(V(BATH, 0, 1.8, 1.0)), 50))
SHOTS[25]['cam'] = dyn(lambda u, P: (_hd('prota') + Vector((0.25, lerp(1.9, 1.3, ease_out(min(1, u * 2))), -0.15)), _hd('prota') + Vector((0, 0, -0.2)), 50, 3.0))
SHOTS[26]['cam'] = dyn(lambda u, P: (C['prota'].root.location * Vector((1, 1, 0)) + Vector((1.4, 4.4, 1.5)), C['prota'].root.location * Vector((1, 1, 0)) + Vector((0, 0, 0.9)), 44))
SHOTS[28]['cam'] = dyn(lambda u, P: (C['prota'].root.location + Vector((1.2, 5.0, 1.6)), C['prota'].root.location + Vector((0, 0, 0.9)), 46))
SHOTS[29]['cam'] = dyn(lambda u, P: (Vector(V(PRES, 10.6, 2.0, lerp(1.6, 4.6, ease(u)))), C['prota'].root.location + Vector((0, 0, 1.0)), 44))
SHOTS[31]['cam'] = dyn(lambda u, P: (Vector(V(PRES, 11.4, -2.4, 5.3)), lerp3(_hd('prota'), C['prota'].extras['glass'].matrix_world.translation, ease(u)), 38, 4.0))
SHOTS[32]['cam'] = dyn(lambda u, P: (Vector(V(PRES, 10.3, -2.2, 5.3)), _hd('presPJ') + Vector((0, 0, lerp(-0.4, 0.1, ease(u)))), 40))
SHOTS[33]['cam'] = dyn(lambda u, P: (_hd('presPJ') + Vector((0.1, lerp(1.6, 0.75, ease_out(min(1, u * 1.8))), 0.0)), _hd('presPJ'), 40, 2.8))
SHOTS[34]['cam'] = dyn(lambda u, P: (Vector((PRES.x + 9.95 + math.sin(0.15 + u * 0.6) * 2.4, PRES.y - 4.5 + math.cos(0.15 + u * 0.6) * 2.4, 5.3)), Vector(V(PRES, 9.95, -4.5, 5.0)), 42))
SHOTS[35]['cam'] = dyn(lambda u, P: (_hd('presPJ') + Vector((0.35, lerp(1.1, 2.2, ease(u)), 0.05)), _hd('presPJ') + Vector((-0.25, 0, -0.15)), 44))
SHOTS[38]['cam'] = dyn(lambda u, P: (Vector(V(PRESS, 0.3, lerp(-3.2, -1.7, ease_out(min(1, u * 2))), 1.85)), Vector(V(PRESS, 0, 0.6, 1.75)), 42, 3.5))
SHOTS[41]['cam'] = dyn(lambda u, P: (Vector(V(CLIFF, 3.4, 3.4, lerp(2.0, 1.6, ease(u)))), Vector(V(CLIFF, 0, lerp(0.8, -1.5, ease(seg(u, 0.25, 1))), lerp(1.4, -4.0, ease(seg(u, 0.25, 1))))), 44))
SHOTS[44]['cam'] = dyn(lambda u, P: (lerp3(V(CLIFF, 6.0, 6.0, 1.4), V(CLIFF, 4.6, 3.4, 1.2), ease(u)), C['chango'].root.location + Vector((0, 0, 0.7)), 42))
SHOTS[45]['cam'] = dyn(lambda u, P: (_hd('chango') + Vector((0.5, lerp(-2.0, -1.2, ease(u)), 0.05)), _hd('chango') + Vector((0, 0, -0.1)), 42, 3.0))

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
    # plátano en el baño y moscas
    bb = P.get('banana_bath')
    W['banana_f'].location = bb if bb else (0, 0, -500)
    for k, fl in enumerate(W['flies']):
        if bb or P['flies']:
            c0 = Vector(bb) if bb else Vector((BATH.x, BATH.y + 2.7, 0.7))
            fl.location = c0 + Vector((math.cos(T * 9 + k * 1.6) * 0.25, math.sin(T * 11 + k) * 0.25, 0.25 + math.sin(T * 7 + k) * 0.1)); fl.hide_render = False
        else: fl.hide_render = True
    if P.get('_drops'):
        pass
    else:
        for d in W['drops']: d.hide_render = True
    apply(P, T)
    if P.get('_drops'):
        sh22_drops(u)
    # cámara
    cam = Cam(W); cs = s['cam']
    if 'dyn' in cs:
        r = cs['dyn'](u, P); pos, look, fov = r[0], r[1], r[2]; dof = r[3] if len(r) > 3 else None
    else:
        e = cs['e'](u); pos = lerp3(cs['p0'], cs['p1'], e); look = lerp3(cs['l0'], cs['l1'], e); fov = lerp(cs['fov'], cs['fov1'], e); dof = cs['dof']
    shake = 0.0
    if i == 14: shake = 0.02 * max([max(0, 1 - abs(T - pt - 0.05) / 0.12) for pt in PA_T])
    if i == 38: shake = 0.015 * abs(math.sin(t * 7)) ** 8
    if shake: pos = Vector(pos) + Vector((math.sin(T * 91) * shake, math.cos(T * 77) * shake, math.sin(T * 63) * shake))
    cam.set(Vector(pos), Vector(look), fov, dof)
    # fundido final
    W['sc'].view_settings.exposure = -10 * clamp((T - 74.55) / 0.35)
    return i

def sh22_drops(u):
    p = C['prota']; bpy.context.view_layer.update()
    tip = p.extras['dropper'].matrix_world @ Vector((0, -0.2, -1.0))
    for i, d in enumerate(W['drops']):
        f = u * 3.3 - i * 0.9
        if 0 <= f < 1: d.hide_render = False; d.location = (tip.x, tip.y, tip.z - f * f * (tip.z - 0.35))
        else: d.hide_render = True

def mid_frames():
    out = []
    for i, s in enumerate(SHOTS):
        e = SHOTS[i + 1]['t'] if i + 1 < len(SHOTS) else DURATION
        out.append(int(round((s['t'] + e) / 2 * FPS)))
    return out
