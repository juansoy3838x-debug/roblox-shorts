// Efectos deterministas (dependen solo del tiempo): explosión, humo, chorro de agua, sepia.
import * as THREE from 'three';
import { mulberry32, clamp } from './config.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);

export function buildEffects(scene) {
  const rnd = mulberry32(42);

  // --- Explosión de la máquina: tornillos/engranes + humo ---
  const debris = [];
  const metal = new THREE.MeshStandardMaterial({ color: '#8a8f96', metalness: 0.7, roughness: 0.35 });
  const rust = new THREE.MeshStandardMaterial({ color: '#9c5a2c', metalness: 0.4, roughness: 0.6 });
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(BOX, rnd() > 0.5 ? metal : rust);
    const s = 0.12 + rnd() * 0.3;
    m.scale.set(s, s * (0.4 + rnd()), s);
    m.castShadow = true;
    const a = rnd() * Math.PI * 2, up = 4 + rnd() * 9, sp = 2 + rnd() * 6;
    m.userData = { v: new THREE.Vector3(Math.cos(a) * sp, up, Math.sin(a) * sp), spin: new THREE.Vector3(rnd() * 12, rnd() * 12, rnd() * 12) };
    scene.add(m); debris.push(m);
  }
  const smoke = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: i < 4 ? '#ffb347' : '#6d6a66', transparent: true, opacity: 0.8, depthWrite: false, flatShading: true, emissive: i < 4 ? '#ff6a00' : '#000' }));
    m.userData = { dir: new THREE.Vector3(rnd() - 0.5, 0.4 + rnd(), rnd() - 0.5).normalize(), sp: 1 + rnd() * 2.5, size: 0.8 + rnd() * 1.4 };
    scene.add(m); smoke.push(m);
  }

  function explosion(origin, t) {
    const show = t >= 0;
    const g = -18;
    debris.forEach((m) => {
      m.visible = show;
      if (!show) return;
      const { v, spin } = m.userData;
      const p = origin.clone().addScaledVector(v, t);
      p.y += 0.5 * g * t * t;
      // rebote simple en el suelo
      if (p.y < 0.1) p.y = 0.1;
      m.position.copy(p);
      const tt = Math.min(t, (v.y + Math.sqrt(v.y * v.y + 2 * 18 * origin.y)) / 18);
      m.rotation.set(spin.x * tt, spin.y * tt, spin.z * tt);
    });
    smoke.forEach((m, i) => {
      m.visible = show;
      if (!show) return;
      const { dir, sp, size } = m.userData;
      const k = 1 - Math.exp(-t * 2.2);
      m.position.copy(origin).addScaledVector(dir, sp * k * 2.2);
      m.position.y += t * 0.6;
      m.scale.setScalar(size * (0.3 + k * 1.8));
      m.material.opacity = (i < 4 ? clamp(1 - t * 1.5) : clamp(0.85 - t * 0.12)) ;
      m.visible = m.material.opacity > 0.01;
    });
  }

  // --- Chorro de agua del pozo ---
  const waterMat = new THREE.MeshStandardMaterial({ color: '#56b6ff', transparent: true, opacity: 0.82, emissive: '#0d4a8a', roughness: 0.1, metalness: 0.1 });
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 1, 20, 1, true), waterMat);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 10), waterMat);
  scene.add(jet, cap);
  const drops = [];
  for (let i = 0; i < 90; i++) {
    const d = new THREE.Mesh(BOX, waterMat);
    d.scale.setScalar(0.12 + rnd() * 0.18);
    d.userData = { a: rnd() * Math.PI * 2, sp: 1.5 + rnd() * 4, ph: rnd(), up: 6 + rnd() * 6 };
    scene.add(d); drops.push(d);
  }
  function waterJet(height, t, on) {
    jet.visible = cap.visible = on;
    drops.forEach((d) => (d.visible = on));
    if (!on) return;
    const h = Math.max(0.01, height);
    jet.scale.set(1 + Math.sin(t * 20) * 0.04, h, 1 + Math.cos(t * 17) * 0.04);
    jet.position.set(0, 0.6 + h / 2, 0);
    cap.position.set(0, 0.6 + h, 0);
    cap.scale.set(1.2 + Math.sin(t * 13) * 0.1, 0.7, 1.2);
    drops.forEach((d) => {
      const { a, sp, ph, up } = d.userData;
      const tt = ((t * 0.8 + ph) % 1.4);
      const y0 = 0.6 + h * (0.3 + ph * 0.7);
      d.position.set(Math.cos(a) * sp * tt, Math.max(0.05, y0 + up * 0.3 * tt - 9 * tt * tt), Math.sin(a) * sp * tt);
    });
  }

  return { explosion, waterJet, debris, smoke, jet };
}

// Pase de postproceso: sepia (flashback) + viñeta + grano suave.
export const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    sepia: { value: 0 },
    vignette: { value: 0.35 },
    flash: { value: 0 },
    time: { value: 0 },
    grain: { value: 0 },          // grano de película
    tint: { value: new THREE.Color(1, 1, 1) }, // tinte multiplicativo (noche azul)
    desat: { value: 0 },          // desaturación
    fisheye: { value: 0 },        // distorsión de mirilla
    mask: { value: 0 },           // máscara circular de mirilla (0 = sin máscara)
    redFlash: { value: 0 },       // destello rojo (sustos)
    divider: { value: 0 },        // línea de pantalla dividida
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sepia, vignette, flash, time, grain, desat, fisheye, mask, redFlash, divider; uniform vec3 tint; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time) * 43758.5453); }
    void main(){
      vec2 uv = vUv;
      vec2 q = uv - 0.5; q.x *= 0.5625;
      if (fisheye > 0.0) { // ojo de pez (barril)
        float r = length(q);
        vec2 qq = q * (1.0 + fisheye * r * r * 5.0); // barril: centro intacto, bordes comprimidos
        qq.x /= 0.5625; uv = qq + 0.5;
      }
      vec4 c = texture2D(tDiffuse, clamp(uv, 0.0, 1.0));
      vec3 s = vec3(dot(c.rgb, vec3(0.393,0.769,0.189)), dot(c.rgb, vec3(0.349,0.686,0.168)), dot(c.rgb, vec3(0.272,0.534,0.131)));
      c.rgb = mix(c.rgb, s, sepia);
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = mix(c.rgb, vec3(l), desat) * tint;
      c.rgb += (hash(vUv*vec2(1080.,1920.)) - 0.5) * (0.04 * sepia + grain);
      vec2 d = vUv - 0.5; d.x *= 0.5625;
      c.rgb *= 1. - vignette * smoothstep(0.25, 0.75, length(d) * 1.3);
      if (mask > 0.0) { float r = length(d); c.rgb *= 1.0 - smoothstep(mask, mask + 0.03, r); }
      c.rgb = mix(c.rgb, vec3(1.,0.95,0.85), flash);
      c.rgb = mix(c.rgb, vec3(0.6, 0.0, 0.02), redFlash);
      if (divider > 0.0 && abs(vUv.y - 0.5) < 0.003) c.rgb = vec3(0.0);
      gl_FragColor = c;
    }`,
};
