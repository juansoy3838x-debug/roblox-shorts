// Modelos R6 externos (.glb sin esqueleto): se normalizan a unidades R6 (5.2 de alto, cara hacia +z)
// y se cortan en partes (cabeza, torso, brazos, piernas, pelo) para engancharlas a las articulaciones
// de R6Character, así el modelo se anima con el mismo sistema que los personajes de bloques.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const R6 = { HIP: 2, SHOULDER: 4, HEIGHT: 5.2, ARM_X: 1.5, LEG_X: 0.5 };
const CACHE = {};

/**
 * Carga y corta un modelo. `hairMaterial`: nombre (o parte del nombre) del material del pelo/accesorio.
 * `flip`: gira 180° si el modelo mira hacia -z.
 */
export async function loadR6Model(url, { hairMaterial = 'Handle', flip = true } = {}) {
  if (CACHE[url]) return CACHE[url];
  const gltf = await new GLTFLoader().loadAsync(url);
  const root = gltf.scene; root.updateMatrixWorld(true);
  // geometrías en espacio del mundo
  const items = [];
  root.traverse((o) => { if (o.isMesh) { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); items.push({ g, mat: o.material, hair: (o.material.name || '').includes(hairMaterial) }); } });
  const body = items.filter((i) => !i.hair);
  const box = new THREE.Box3(); body.forEach((i) => { i.g.computeBoundingBox(); box.union(i.g.boundingBox); });
  const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const k = R6.HEIGHT / size.y;
  const norm = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-c.x, -box.min.y, -c.z));
  if (flip) norm.premultiply(new THREE.Matrix4().makeRotationY(Math.PI));
  items.forEach((i) => i.g.applyMatrix4(norm));

  // corta el cuerpo por triángulos según la posición de su centro
  const parts = { head: [], torso: [], armL: [], armR: [], legL: [], legR: [], hair: [] };
  const which = (x, y) => (y > R6.SHOULDER + 0.02 ? 'head' : Math.abs(x) > 1.0 && y > R6.HIP ? (x < 0 ? 'armL' : 'armR') : y < R6.HIP ? (x < 0 ? 'legL' : 'legR') : 'torso');
  for (const it of items) {
    const g = it.g.index ? it.g.toNonIndexed() : it.g;
    if (it.hair) { parts.hair.push({ g, mat: it.mat }); continue; }
    const pos = g.attributes.position, buckets = {};
    for (let t = 0; t < pos.count; t += 3) {
      const x = (pos.getX(t) + pos.getX(t + 1) + pos.getX(t + 2)) / 3, y = (pos.getY(t) + pos.getY(t + 1) + pos.getY(t + 2)) / 3;
      (buckets[which(x, y)] ||= []).push(t);
    }
    for (const [name, tris] of Object.entries(buckets)) {
      const out = new THREE.BufferGeometry();
      for (const [attrName, attr] of Object.entries(g.attributes)) {
        const n = attr.itemSize, arr = new attr.array.constructor(tris.length * 3 * n);
        tris.forEach((t, j) => { for (let v = 0; v < 3; v++) for (let q = 0; q < n; q++) arr[(j * 3 + v) * n + q] = attr.array[(t + v) * n + q]; });
        out.setAttribute(attrName, new THREE.BufferAttribute(arr, n, attr.normalized));
      }
      parts[name].push({ g: out, mat: it.mat });
    }
  }
  const info = Object.fromEntries(Object.entries(parts).map(([n, l]) => [n, l.reduce((s, p) => s + p.g.attributes.position.count / 3, 0)]));
  CACHE[url] = { parts, info };
  return CACHE[url];
}

/**
 * Viste a un R6Character con el modelo. Oculta sus bloques y pone las partes del modelo en cada articulación.
 * keepHead: usa la cabeza redonda propia (con sus expresiones) y del modelo solo el pelo.
 * hairColor: tiñe el pelo (el del modelo viene blanco).
 */
export function dressWithModel(c, model, { keepHead = true, hairColor = null } = {}) {
  const joints = {
    torso: [c.root, new THREE.Vector3(0, 0, 0)],
    armL: [c.hombroIzq, new THREE.Vector3(-R6.ARM_X, R6.SHOULDER, 0)], armR: [c.hombroDer, new THREE.Vector3(R6.ARM_X, R6.SHOULDER, 0)],
    legL: [c.caderaIzq, new THREE.Vector3(-R6.LEG_X, R6.HIP, 0)], legR: [c.caderaDer, new THREE.Vector3(R6.LEG_X, R6.HIP, 0)],
    head: [c.cuello, new THREE.Vector3(0, R6.SHOULDER, 0)], hair: [c.cuello, new THREE.Vector3(0, R6.SHOULDER, 0)],
  };
  const hide = { torso: c.torso, armL: c.brazoIzq, armR: c.brazoDer, legL: c.piernaIzq, legR: c.piernaDer, head: c.cabeza };
  c.modelParts = [];
  for (const [name, list] of Object.entries(model.parts)) {
    if (name === 'head' && keepHead) continue;
    const [parent, origin] = joints[name];
    for (const { g, mat } of list) {
      const geo = g.clone(); geo.translate(-origin.x, -origin.y, -origin.z);
      let m = mat;
      if (name === 'hair' && hairColor) { m = mat.clone(); m.color = new THREE.Color(hairColor); }
      const mesh = new THREE.Mesh(geo, m); mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh); c.modelParts.push(mesh);
    }
    if (hide[name]) { hide[name].material = Array.isArray(hide[name].material) ? hide[name].material.map(() => INVISIBLE) : INVISIBLE; hide[name].castShadow = false; }
  }
  if (c.hair && model.parts.hair.length) c.hair.visible = false;
}
const INVISIBLE = new THREE.MeshBasicMaterial({ visible: false });

// ---------------------------------------------------------------- peinados .glb (accesorios de cabeza)
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
const HAIR_CACHE = {};
/** Carga un peinado/accesorio. Calcula su caja (también si trae huesos). */
export async function loadHairModel(url) {
  if (HAIR_CACHE[url]) return HAIR_CACHE[url];
  const scene = (await new GLTFLoader().loadAsync(url)).scene;
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3();
  scene.traverse((o) => { if (o.isMesh) { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } else box.expandByObject(o); } });
  HAIR_CACHE[url] = { scene, box };
  return HAIR_CACHE[url];
}
/**
 * Pone el peinado en la cabeza de un R6Character (hijo del cuello, unidades R6: cabeza y 0..1.2, radio 0.6).
 * width: ancho final; top: altura de la parte de arriba; dz: desplazamiento adelante/atrás; flip: girar 180°.
 */
export function attachHairModel(c, hair, { color = null, width = 1.42, top = 1.34, dz = -0.04, dy = 0, flip = false, rotX = 0, cap = null } = {}) {
  const inst = cloneSkinned(hair.scene);
  const size = hair.box.getSize(new THREE.Vector3()), ctr = hair.box.getCenter(new THREE.Vector3());
  const k = width / size.x;
  const holder = new THREE.Group();
  const inner = new THREE.Group(); inner.add(inst); inst.position.set(-ctr.x, -hair.box.max.y, -ctr.z); // arriba-centro en el origen
  inner.scale.setScalar(k); if (flip) inner.rotation.y = Math.PI; inner.rotation.x = rotX;
  holder.add(inner); holder.position.set(0, top + dy, dz);
  inst.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (color) { o.material = o.material.clone(); o.material.color = new THREE.Color(color); } } });
  c.cuello.add(holder);
  if (cap) { // casquete del color del pelo debajo del modelo: tapa las calvas de la nuca
    const capM = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: cap, roughness: 0.7 }));
    capM.position.set(0, 0.62, -0.06); capM.scale.y = 1.05; capM.rotation.x = -0.5; c.cuello.add(capM); holder.userData.cap = capM;
    // lados y nuca (deja libre la cara: ±60° al frente)
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.635, 0.62, 0.75, 32, 1, true, Math.PI * 0.34, Math.PI * 1.32), new THREE.MeshStandardMaterial({ color: cap, roughness: 0.7, side: THREE.DoubleSide }));
    shell.position.set(0, 0.62, 0); c.cuello.add(shell);
  }
  if (c.hair) c.hair.visible = false;
  c.hairModel = holder;
  return holder;
}
