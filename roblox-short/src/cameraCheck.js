// "Camera check": valida por raycasting que la cámara
//   (a) no esté dentro de una pared/objeto sólido, y
//   (b) no quede detrás de un personaje gigante (u otro sólido) que tape al sujeto del plano.
// Si falla, propone una posición corregida cercana.
import * as THREE from 'three';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const PROXY_MAT = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); // DoubleSide: detecta caras internas
const GIANT_HEIGHT = 2.5;

// Dos direcciones fijas no alineadas con los ejes (evitan rozar aristas).
const PROBE_DIRS = [new THREE.Vector3(0.31, 0.84, 0.44).normalize(), new THREE.Vector3(-0.62, 0.27, -0.74).normalize(), new THREE.Vector3(0.7, -0.2, -0.68).normalize()];

export class CameraChecker {
  constructor(staticColliders) {
    this.ray = new THREE.Raycaster();
    this.staticProxies = staticColliders.map((m) => this._proxyFromObject(m, m.userData.solid || 'sólido'));
    this.dynamicProxies = new Map();
  }

  _proxyFromObject(obj, label) {
    obj.updateWorldMatrix(true, true);
    const b = new THREE.Box3().setFromObject(obj);
    const p = new THREE.Mesh(BOX, PROXY_MAT);
    this._fit(p, b);
    p.userData.label = label;
    return p;
  }

  _fit(p, b) {
    b.getCenter(p.position);
    b.getSize(p.scale);
    p.scale.max(new THREE.Vector3(0.01, 0.01, 0.01));
    p.updateMatrixWorld(true);
  }

  /** Actualiza las cajas de los personajes gigantes (cambian cada fotograma). */
  updateCharacters(characters) {
    const b = new THREE.Box3();
    for (const c of characters) {
      if (c.ghost) continue;
      let p = this.dynamicProxies.get(c.name);
      if (!p) { p = new THREE.Mesh(BOX, PROXY_MAT); p.userData.label = `gigante "${c.name}"`; p.userData.char = c; this.dynamicProxies.set(c.name, p); }
      p.userData.active = c.root.visible && c.height >= GIANT_HEIGHT;
      if (!p.userData.active) continue;
      c.root.updateWorldMatrix(true, true);
      // Caja ajustada a los 6 bloques (sin accesorios)
      b.makeEmpty();
      for (const blk of c.blocks) b.union(new THREE.Box3().setFromObject(blk));
      this._fit(p, b);
    }
  }

  _targets(excludeName, ignore = []) {
    const dyn = [...this.dynamicProxies.values()].filter((p) => p.userData.active && p.userData.char.name !== excludeName);
    return [...this.staticProxies, ...dyn].filter((p) => !ignore.includes(p.userData.label));
  }

  /** ¿Está el punto dentro de algún sólido? (raycast: si el primer impacto es una cara interna, estamos dentro) */
  insideSolid(pos, excludeName, ignore) {
    const targets = this._targets(excludeName, ignore);
    let insideVotes = 0, label = null;
    for (const dir of PROBE_DIRS) {
      this.ray.set(pos, dir); this.ray.far = 500;
      const hit = this.ray.intersectObjects(targets, false)[0];
      if (hit && hit.face && hit.face.normal.dot(dir) > 0) { insideVotes++; label = hit.object.userData.label; }
    }
    return insideVotes >= 2 ? label : null;
  }

  /** ¿Qué hay entre la cámara y el sujeto? */
  occluder(pos, subjectPoint, subjectName, ignore) {
    const dir = subjectPoint.clone().sub(pos);
    const dist = dir.length();
    dir.normalize();
    this.ray.set(pos, dir); this.ray.far = Math.max(0, dist - 0.35);
    const hit = this.ray.intersectObjects(this._targets(subjectName, ignore), false)[0];
    return hit ? hit.object.userData.label : null;
  }

  check(pos, subjectPoint, subjectName, ignore = []) {
    const inside = this.insideSolid(pos, null, ignore);
    const occ = subjectPoint ? this.occluder(pos, subjectPoint, subjectName, ignore) : null;
    return { ok: !inside && !occ, inside, occluder: occ };
  }

  /**
   * Busca la posición válida más cercana: acerca la cámara al sujeto y/o la eleva.
   * Devuelve { pos, result, corrected }.
   */
  correct(pos, subjectPoint, subjectName, ignore = []) {
    const first = this.check(pos, subjectPoint, subjectName, ignore);
    if (first.ok) return { pos, result: first, corrected: false };
    const candidates = [];
    const toSubj = subjectPoint ? subjectPoint.clone().sub(pos) : new THREE.Vector3();
    for (const f of [0.1, 0.2, 0.3, 0.45, 0.6, 0.75]) for (const up of [0, 0.75, 1.5, 3, 5]) {
      const c = pos.clone().addScaledVector(toSubj, f); c.y += up;
      candidates.push({ c, cost: f * toSubj.length() + up });
    }
    for (const up of [1, 2, 4, 7]) { const c = pos.clone(); c.y += up; candidates.push({ c, cost: up }); }
    candidates.sort((a, b) => a.cost - b.cost);
    for (const { c } of candidates) {
      const r = this.check(c, subjectPoint, subjectName, ignore);
      if (r.ok) return { pos: c, result: first, corrected: true };
    }
    return { pos, result: first, corrected: false };
  }
}
