# blender -b -P blender/run.py -- --story pistolas [--frames 1,2,3 | --range a b | --tvprep] --out DIR
import sys, os, time, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
args = sys.argv[sys.argv.index('--') + 1:]
def opt(k, d=None):
    return args[args.index(k) + 1] if k in args else d
story = importlib.import_module(opt('--story', 'pistolas'))
out = os.path.abspath(opt('--out', 'frames_bl'))
os.makedirs(out, exist_ok=True)
import lib
t0 = time.time(); story.build(); lib._KIDS = None; print('BUILD', round(time.time() - t0, 1), 's', flush=True)
sc = bpy.context.scene
if '--samples' in args: sc.eevee.taa_render_samples = int(opt('--samples'))
if '--scale' in args: sc.render.resolution_percentage = int(opt('--scale'))
if '--prep' in args:
    story.prep(); print('PREP ok', flush=True); sys.exit(0)
if '--tvprep' in args:
    import lib
    from mathutils import Vector
    f = story.mid_frames()[36]; sc.frame_set(f); story.frame(f)
    sc.render.resolution_x, sc.render.resolution_y = 960, 540
    lib.Cam(story.W).set(Vector(story.V(story.PRESS, 0, -3.6, 2.0)), Vector(story.V(story.PRESS, 0, 0.8, 1.9)), 26)
    sc.render.filepath = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tv_pres.png')
    bpy.ops.render.render(write_still=True); print('TV ok', flush=True); sys.exit(0)
if '--loop' in args:
    a, b = int(args[args.index('--loop') + 1]), int(args[args.index('--loop') + 2]); t0 = time.time()
    for f in range(a, b + 1):
        p = os.path.join(out, 'f_%05d.png' % f)
        if os.path.exists(p): continue
        sc.frame_set(f); story.frame(f); sc.render.filepath = p; bpy.ops.render.render(write_still=True)
        if f % 50 == 0: print('PROG', f, round(time.time() - t0), 's', flush=True)
    print('DONE', flush=True); sys.exit(0)
if '--frames' in args:
    frames = [int(x) for x in opt('--frames').split(',')]
    for k, f in enumerate(frames):
        t = time.time(); sc.frame_set(f); i = story.frame(f)
        sc.render.filepath = os.path.join(out, 'frame_%05d.png' % f); bpy.ops.render.render(write_still=True)
        print('FRAME', f, 'shot', i, round(time.time() - t, 2), 's', flush=True)
else:
    a, b = int(args[args.index('--range') + 1]), int(args[args.index('--range') + 2])
    def h(scene, *rest): story.frame(scene.frame_current)
    bpy.app.handlers.frame_change_pre.append(h)
    sc.frame_start, sc.frame_end = a, b
    sc.render.filepath = os.path.join(out, 'f_'); sc.render.use_overwrite = False; sc.render.use_placeholder = True
    t = time.time(); bpy.ops.render.render(animation=True); print('ANIM', b - a + 1, 'frames', round(time.time() - t, 1), 's', flush=True)
