// Director genérico: arma la escena de una HISTORIA (src/stories/*.js), aplica el plano activo
// a cada instante y renderiza. Render determinista: renderAt(T) depende solo de T.
//
// Una historia exporta:
//   id, title, audio, duration, cast[], shots[] (con `t` = inicio en segundos, opcional),
//   build(scene) -> world { colliders, ... }, reset(world, C) -> P, apply(world, ctx),
//   captions? [{ t0, t1, text }], sfx? [{ t, type }] o (shots) => [...]
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass } from 'three/addons/postprocessing/Pass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { CONFIG, clamp, lerp, easeInOut } from './config.js';
import { R6Character } from './character.js';
import { GradeShader } from './effects.js';
import { CameraChecker } from './cameraCheck.js';
import { Captions } from './captions.js';
import { Overlay } from './overlay.js';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

/** Pase de render en pantalla dividida (arriba / abajo), con una cámara por mitad. */
class SplitRenderPass extends Pass {
  constructor(scene, top, bottom) { super(); this.scene = scene; this.top = top; this.bottom = bottom; this.needsSwap = false; }
  render(renderer, writeBuffer, readBuffer) {
    // Con un render target, three.js usa el viewport/scissor del propio target
    const rt = readBuffer, w = rt.width, h = rt.height;
    renderer.setRenderTarget(rt);
    renderer.clear();
    rt.scissorTest = true;
    for (const [cam, y] of [[this.bottom, 0], [this.top, h / 2]]) {
      rt.viewport.set(0, y, w, h / 2); rt.scissor.set(0, y, w, h / 2);
      renderer.setRenderTarget(rt); // reaplica viewport/scissor
      renderer.clear();
      renderer.render(this.scene, cam);
    }
    rt.scissorTest = false;
    rt.viewport.set(0, 0, w, h); rt.scissor.set(0, 0, w, h);
    renderer.setRenderTarget(rt);
  }
}

export class Director {
  constructor(canvas, story) {
    this.story = story;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(CONFIG.WIDTH, CONFIG.HEIGHT, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = story.exposure ?? 1.05;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(CONFIG.CAMERA_FOV, CONFIG.WIDTH / CONFIG.HEIGHT, 0.05, 900);
    this.splitCams = [0, 1].map(() => new THREE.PerspectiveCamera(50, CONFIG.WIDTH / (CONFIG.HEIGHT / 2), 0.05, 900));

    this.world = story.build(this.scene, this);
    this.C = {};
    for (const d of story.cast) {
      const c = new R6Character(d);
      this.C[d.name] = c;
      this.scene.add(c.root);
    }
    this.cast = Object.values(this.C);
    this.checker = new CameraChecker(this.world.colliders);
    this.checkEnabled = true;
    this.lastCheck = null;

    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(1);
    this.composer.setSize(CONFIG.WIDTH, CONFIG.HEIGHT);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.splitPass = new SplitRenderPass(this.scene, this.splitCams[0], this.splitCams[1]);
    this.splitPass.enabled = false;
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.splitPass);
    // Oclusión ambiental (sombras de contacto en esquinas y bajo los muebles), si la historia la pide
    if (story.ao) {
      this.aoPass = new GTAOPass(this.scene, this.camera, CONFIG.WIDTH, CONFIG.HEIGHT);
      this.aoPass.output = GTAOPass.OUTPUT.Default;
      this.aoPass.blendIntensity = story.ao.intensity ?? 1;
      this.aoPass.updateGtaoMaterial({ radius: story.ao.radius ?? 0.5, distanceExponent: 1, thickness: 1, scale: 1, samples: 16 });
      this.aoPass.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      this.composer.addPass(this.aoPass);
    }
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);
    this.composer.addPass(new OutputPass());

    this.captions = story.captions ? new Captions(story.captions, story.captionStyle) : null;
    this.overlay = story.overlay ? new Overlay(story.overlay) : null; // motion graphics (no son subtítulos: van también en el video limpio)

    // Tiempos de los planos: explícitos (`t`) o repartidos por igual sobre la duración del audio
    this.duration = story.duration;
    this.totalFrames = Math.round(story.duration * CONFIG.FPS);
    const n = story.shots.length;
    const even = story.duration / n;
    this.shots = story.shots.map((s, i) => ({ ...s, index: i + 1, start: s.t ?? i * even }));
    this.shots.forEach((s, i) => { s.dur = (i + 1 < n ? this.shots[i + 1].start : story.duration) - s.start; });
    this.sfx = typeof story.sfx === 'function' ? story.sfx(this.shots) : (story.sfx || []);
  }

  shotAt(T) {
    let i = 0;
    while (i + 1 < this.shots.length && T >= this.shots[i + 1].start) i++;
    const s = this.shots[i];
    const local = T - s.start;
    return { shot: s, u: clamp(local / s.dur), local };
  }

  /** Sujeto del plano: nombre de personaje, punto [x,y,z], {at, of} o función (u) => cualquiera. */
  _subject(shot, u) {
    const s = typeof shot.subject === 'function' ? shot.subject(u) : shot.subject;
    if (Array.isArray(s)) return { point: V(s), name: null };
    if (s && typeof s === 'object' && s.at) return { point: V(s.at), name: s.of };
    const c = this.C[s];
    return c ? { point: c.headWorld(), name: s } : { point: null, name: null };
  }

  _camera(shot, u, T) {
    const cam = shot.cam;
    const e = cam.ease ? cam.ease(u) : easeInOut(u);
    let pos, look;
    if (cam.dyn) {
      ({ pos, look } = cam.dyn(u, this)); // cámara calculada a partir de la escena (p. ej. inserto del teléfono)
    } else if (cam.orbit) {
      const o = cam.orbit;
      const a = lerp(o.a0, o.a1, e);
      const c = V(o.center);
      pos = new THREE.Vector3(c.x + Math.sin(a) * o.radius, o.height, c.z + Math.cos(a) * o.radius);
      look = c;
    } else {
      pos = V(cam.from.pos).lerp(V(cam.to.pos), e);
      look = V(cam.from.look).lerp(V(cam.to.look), e);
      if (cam.follow) {
        const base = this.C[cam.follow].root.position;
        pos.add(base); look.add(base);
      }
    }
    const amp = shot.shake ? shot.shake(u, T) : 0;
    if (amp > 0) {
      const s = (f, p) => Math.sin(T * f + p);
      const off = new THREE.Vector3(s(53, 0) + s(31, 1.3) * 0.5, s(47, 2.1) + s(29, 0.7) * 0.5, s(41, 4.2) * 0.5).multiplyScalar(amp);
      pos.add(off); look.add(off.multiplyScalar(0.6));
    }
    return { pos, look };
  }

  /** Coloca todo para el instante T (segundos). Devuelve info del plano y del camera check. */
  setTime(T) {
    const { shot, u, local } = this.shotAt(T);
    for (const c of this.cast) c.reset();
    this.P = this.story.reset(this.world, this.C);

    const g = this.grade.uniforms;
    g.sepia.value = shot.sepia ? shot.sepia(u) : 0;
    g.flash.value = shot.flash ? shot.flash(u) : 0;
    g.time.value = T;
    g.vignette.value = 0.35; g.grain.value = 0; g.desat.value = 0; g.tint.value.setRGB(1, 1, 1);
    g.fisheye.value = 0; g.mask.value = 0; g.redFlash.value = 0;

    shot.setup({ C: this.C, P: this.P, u, t: T, local, T, W: this.world });
    this.story.apply(this.world, { shot, u, T, local, P: this.P, C: this.C, grade: g, director: this });

    for (const c of this.cast) c.updateFace(T);
    this.scene.updateMatrixWorld(true);
    let { pos, look } = this._camera(shot, u, T);

    // ---- CAMERA CHECK ----
    let check = { ok: true, inside: null, occluder: null, corrected: false };
    if (this.checkEnabled) {
      this.checker.updateCharacters(this.cast);
      const subj = this._subject(shot, u);
      const r = this.checker.correct(pos, subj.point, subj.name, shot.ignore);
      check = { ...r.result, corrected: r.corrected };
      pos = r.pos;
    }
    const fov = shot.cam.fov || CONFIG.CAMERA_FOV;
    if (this.camera.fov !== fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    this.camera.position.copy(pos);
    this.camera.lookAt(look);
    if (shot.cam.roll) this.camera.rotateZ(shot.cam.roll(u));
    this.camera.updateMatrixWorld();

    // Pantalla dividida: shot.split = { top: {from,to,fov}, bottom: {from,to,fov} }
    const split = !!shot.split;
    this.renderPass.enabled = !split; this.splitPass.enabled = split;
    g.divider.value = split ? 1 : 0;
    if (split) {
      const e = (shot.cam.ease || easeInOut)(u);
      [shot.split.top, shot.split.bottom].forEach((c, i) => {
        const cam = this.splitCams[i];
        cam.fov = c.fov || 50; cam.updateProjectionMatrix();
        cam.position.copy(V(c.from.pos).lerp(V(c.to.pos), e));
        cam.lookAt(V(c.from.look).lerp(V(c.to.look), e));
        cam.updateMatrixWorld();
      });
    }
    this.lastCheck = check;
    return { shot: shot.index, word: shot.word, u, check };
  }

  renderAt(T) {
    const info = this.setTime(T);
    this.composer.render();
    if (this.overlay) this.overlay.render(this.renderer, T);
    if (this.captions) this.captions.render(this.renderer, T);
    return info;
  }

  renderFrame(i) { return this.renderAt(i / CONFIG.FPS); }

  /** Recorre la secuencia sin renderizar y devuelve un informe del camera check. */
  checkSequence(stepFrames = 2) {
    const report = this.shots.map((s) => ({ shot: s.index, word: s.word, start: +s.start.toFixed(2), frames: 0, inside: 0, occluded: 0, corrected: 0, examples: new Set() }));
    for (let f = 0; f < this.totalFrames; f += stepFrames) {
      const info = this.setTime(f / CONFIG.FPS);
      const r = report[info.shot - 1];
      r.frames++;
      if (info.check.inside) { r.inside++; r.examples.add(`dentro de ${info.check.inside}`); }
      if (info.check.occluder) { r.occluded++; r.examples.add(`tapado por ${info.check.occluder}`); }
      if (info.check.corrected) r.corrected++;
    }
    return report.map((r) => ({ ...r, examples: [...r.examples].slice(0, 3).join('; ') }));
  }
}
