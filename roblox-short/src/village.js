// Escenario 100% procedural: calle, aceras, casas con ventanas brillantes, farolas,
// árboles cúbicos, pozo, máquina estiradora, podio, escalera y el set subterráneo (tubería).
import * as THREE from 'three';
import { mulberry32 } from './config.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });

export const UNDERGROUND_X = 200; // el set de la tubería vive lejos del pueblo

function block(parent, mat, sx, sy, sz, x, y, z, { cast = true, receive = true, collider = null } = {}) {
  const m = new THREE.Mesh(BOX, mat);
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = receive;
  parent.add(m);
  if (collider) collider.push(m);
  return m;
}

export function buildVillage(scene) {
  const rnd = mulberry32(1110);
  const colliders = [];          // mallas sólidas usadas por el "camera check"
  const world = new THREE.Group(); world.name = 'pueblo';
  scene.add(world);

  // ---------- Cielo (domo con degradado) + niebla ----------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      top: { value: new THREE.Color('#3b6fd1') },
      mid: { value: new THREE.Color('#f6b38a') },
      bottom: { value: new THREE.Color('#ffd9a8') },
      dark: { value: 0 },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top, mid, bottom; uniform float dark; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = h > 0.08 ? mix(mid, top, smoothstep(0.08, 0.6, h)) : mix(bottom, mid, smoothstep(-0.1, 0.08, h));
      gl_FragColor = vec4(mix(c, vec3(0.02,0.015,0.01), dark), 1.); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat);
  sky.renderOrder = -1;
  scene.add(sky);
  scene.fog = new THREE.Fog('#f2c39c', 45, 170);

  // ---------- Luces ----------
  const hemi = new THREE.HemisphereLight('#bcd4ff', '#6b5a3a', 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe2b8', 2.6);
  sun.position.set(-30, 45, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera;
  sc.left = -48; sc.right = 48; sc.top = 48; sc.bottom = -48; sc.near = 1; sc.far = 160;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;          // PCFSoft: sombras suaves
  scene.add(sun, sun.target);

  // ---------- Suelo, calle, aceras, plaza ----------
  const grass = M('#5fae4b');
  block(world, grass, 400, 1, 400, 0, -0.5, 0, { cast: false });
  const asphalt = M('#4a4a52', { roughness: 0.95 });
  block(world, asphalt, 8, 0.06, 140, 0, 0.03, 0, { cast: false });
  const stripes = M('#f2f2f2');
  for (let z = -66; z <= 66; z += 4) if (Math.abs(z) > 12) block(world, stripes, 0.2, 0.07, 1.6, 0, 0.04, z, { cast: false });
  const curb = M('#c9c3b8');
  for (const sx of [-1, 1]) block(world, curb, 3, 0.18, 140, sx * 5.5, 0.09, 0, { cast: false });
  const plaza = M('#d8c7a4', { roughness: 0.9 });
  block(world, plaza, 24, 0.1, 24, 0, 0.05, 0, { cast: false });
  // baldosas
  const tile = M('#c8b48e');
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++)
    if ((i + j) % 2 === 0) block(world, tile, 1.9, 0.11, 1.9, i * 2.2, 0.055, j * 2.2, { cast: false });

  // ---------- Casas altas (el pueblo de los altos) con ventanas emisivas ----------
  const wallCols = ['#e8d5b7', '#d97b66', '#a7c6da', '#f0e6c8', '#b5a3d1', '#9fcf9a', '#e3b04b'];
  const roofCols = ['#7a3b2e', '#3d4f7a', '#5a3e2b', '#2f5d50'];
  const windows = [];
  const housesAt = [];
  for (const side of [-1, 1]) {
    for (let z = -64; z <= 64; z += 8) {
      if (Math.abs(z) < 14) continue; // hueco de la plaza
      housesAt.push([side * 12, z, side]);
    }
  }
  // fila detrás de la plaza
  for (const x of [-16, -8, 8, 16]) housesAt.push([x, -20, 0]);
  for (const [x, z, side] of housesAt) {
    const w = 5 + rnd() * 1.2, d = 5.5, h = 9 + rnd() * 10;
    const wall = M(wallCols[Math.floor(rnd() * wallCols.length)]);
    const house = block(world, wall, w, h, d, x, h / 2, z, { collider: colliders });
    house.userData.solid = 'casa';
    block(world, M(roofCols[Math.floor(rnd() * roofCols.length)]), w + 0.6, 0.8, d + 0.6, x, h + 0.4, z, { collider: colliders });
    // dirección de la fachada hacia la calle / plaza
    const fx = side === 0 ? 0 : -side, fz = side === 0 ? 1 : 0;
    // puerta (alta: es el pueblo de los altos)
    const doorH = Math.min(4.5, h * 0.35);
    const door = M('#5b3a1e');
    if (side !== 0) block(world, door, 0.12, doorH, 1.4, x + fx * (w / 2 + 0.05), doorH / 2, z, { cast: false });
    else block(world, door, 1.4, doorH, 0.12, x, doorH / 2, z + d / 2 + 0.05, { cast: false });
    // ventanas
    for (let y = doorH + 1.2; y < h - 1; y += 2.4) {
      for (const o of [-1.4, 1.4]) {
        if (side !== 0) windows.push([x + fx * (w / 2 + 0.06), y, z + o, 0.1, 1.3, 0.9]);
        else windows.push([x + o, y, z + d / 2 + 0.06, 0.9, 1.3, 0.1]);
      }
    }
  }
  const winMat = new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffbf4d', emissiveIntensity: 1.6, roughness: 0.3 });
  const winMesh = new THREE.InstancedMesh(BOX, winMat, windows.length);
  const m4 = new THREE.Matrix4();
  windows.forEach(([x, y, z, sx, sy, sz], i) => {
    m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz));
    winMesh.setMatrixAt(i, m4);
  });
  world.add(winMesh);

  // ---------- Farolas ----------
  const pole = M('#2b2b30', { metalness: 0.6, roughness: 0.4 });
  const bulb = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 3 });
  const lampSpots = [];
  for (const side of [-1, 1]) for (let z = -60; z <= 60; z += 16) lampSpots.push([side * 6.6, z, side]);
  lampSpots.push([-11, 11, 1], [11, -11, -1], [11, 11, -1], [-11, -11, 1]);
  for (const [x, z, side] of lampSpots) {
    const p = block(world, pole, 0.22, 6, 0.22, x, 3, z, { collider: colliders });
    p.userData.solid = 'farola';
    block(world, pole, 1.2, 0.15, 0.15, x - side * 0.5, 6, z);
    block(world, bulb, 0.5, 0.35, 0.5, x - side * 1.0, 5.8, z, { cast: false });
  }
  for (const [x, z] of [[-11, 11], [11, 11], [11, -11], [-11, -11]]) {
    const pl = new THREE.PointLight('#ffcf80', 6, 14, 1.6);
    pl.position.set(x, 5.4, z);
    world.add(pl);
  }

  // ---------- Árboles cúbicos ----------
  const trunk = M('#7b4f2c');
  const leafCols = ['#3f8f3a', '#4fa64a', '#2f7a35'];
  const treeSpots = [[-9, 9], [9, 9], [-9, -9], [9, -9], [-18, 4], [18, -3], [-20, -8], [20, 9], [-15, 30], [15, -30], [-15, -40], [15, 44]];
  for (const [x, z] of treeSpots) {
    const tr = block(world, trunk, 0.5, 2.6, 0.5, x, 1.3, z, { collider: colliders });
    tr.userData.solid = 'árbol';
    const lc = M(leafCols[Math.floor(rnd() * 3)]);
    block(world, lc, 2.4, 2.0, 2.4, x, 3.4, z, { collider: colliders });
    block(world, lc, 1.6, 1.2, 1.6, x + 0.2, 4.9, z - 0.1);
  }

  // ---------- Pozo (centro de la plaza) ----------
  const stone = M('#8d8a86', { roughness: 0.95 });
  const well = new THREE.Group(); well.name = 'pozo';
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.3, 1.0, 20, 1, true), stone);
  ring.material = stone.clone(); ring.material.side = THREE.DoubleSide;
  ring.position.y = 0.5; ring.castShadow = ring.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.12, 6, 20), stone);
  rim.rotation.x = Math.PI / 2; rim.position.y = 1.0; rim.castShadow = true;
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.2, 20), new THREE.MeshBasicMaterial({ color: '#0b0806' }));
  hole.rotation.x = -Math.PI / 2; hole.position.y = 0.25;
  well.add(ring, rim, hole);
  const wood = M('#7a5230');
  // techo del pozo (postes + travesaño + tejado): se oculta cuando el herrero queda atorado
  const wellTop = [-1, 1].map((sx) => block(well, wood, 0.18, 2.4, 0.18, sx * 1.15, 1.2 + 0.5, 0));
  wellTop.push(block(well, wood, 2.6, 0.12, 0.12, 0, 2.7, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.9, 4), M('#8f3b2b'));
  roof.position.y = 3.25; roof.rotation.y = Math.PI / 4; roof.castShadow = true;
  well.add(roof);
  wellTop.push(roof);
  well.userData.top = wellTop;
  scene.add(well);
  const wellCollider = block(world, new THREE.MeshBasicMaterial(), 2.4, 1, 2.4, 0, 0.5, 0, { cast: false, collider: colliders });
  wellCollider.visible = false; wellCollider.userData.solid = 'pozo';
  const roofCollider = block(world, new THREE.MeshBasicMaterial(), 2.6, 0.9, 2.6, 0, 3.25, 0, { cast: false, collider: colliders });
  roofCollider.visible = false; roofCollider.userData.solid = 'techo del pozo';

  // Cubeta (sube vacía en el plano 13)
  const bucket = new THREE.Group();
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.4, 10), M('#6b6b70', { metalness: 0.5 }));
  bk.castShadow = true;
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3, 4), M('#c2a26a'));
  rope.position.y = 1.7;
  bucket.add(bk, rope);
  scene.add(bucket);

  // ---------- Máquina Estiradora ----------
  const machine = new THREE.Group(); machine.name = 'maquina';
  machine.position.set(-7, 0, -6);
  const rust = M('#9c5a2c', { metalness: 0.5, roughness: 0.6 });
  const steel = M('#7d8790', { metalness: 0.7, roughness: 0.35 });
  // ancha: los avatares R6 escalan de forma uniforme (un gigante de 6 m mide 4.6 de ancho)
  const mBase = block(machine, rust, 5.8, 0.4, 2.6, 0, 0.2, 0);
  const pillarL = block(machine, steel, 0.4, 8.5, 0.4, -2.65, 4.25, 0);
  const pillarR = block(machine, steel, 0.4, 8.5, 0.4, 2.65, 4.25, 0);
  const crossbar = block(machine, rust, 6.2, 0.5, 0.6, 0, 8.6, 0);
  const clamp = block(machine, M('#d23c2c', { metalness: 0.3 }), 4.9, 0.3, 1.2, 0, 3, 0);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 16), M('#f2f2f2'));
  gauge.rotation.x = Math.PI / 2; gauge.position.set(-2.65, 2, 0.28); machine.add(gauge);
  const sign = block(machine, M('#ffd23f'), 3.4, 0.7, 0.1, 0, 9.4, 0.1);
  scene.add(machine);
  for (const p of [pillarL, pillarR, mBase]) { p.userData.solid = 'máquina'; colliders.push(p); }

  // ---------- Podio del alcalde ----------
  const podium = new THREE.Group(); podium.position.set(7, 0, -7);
  const pod = block(podium, M('#b03a2e'), 5, 1.5, 5, 0, 0.75, 0, { collider: colliders });
  pod.userData.solid = 'podio';
  block(podium, M('#e8c547'), 5.1, 0.15, 5.1, 0, 1.52, 0);
  for (let i = 0; i < 3; i++) block(podium, M('#9c9087'), 1.6, 0.5 * (i + 1), 0.6, 0, 0.25 * (i + 1), 2.8 + (2 - i) * 0.6);
  scene.add(podium);

  // ---------- Escalera gigante (se dobla y cae, plano 20) ----------
  const ladder = new THREE.Group();
  const lw = M('#c08a4a');
  block(ladder, lw, 0.18, 14, 0.18, -0.6, 7, 0);
  block(ladder, lw, 0.18, 14, 0.18, 0.6, 7, 0);
  for (let y = 0.6; y < 14; y += 0.9) block(ladder, lw, 1.2, 0.12, 0.12, 0, y, 0);
  scene.add(ladder);

  // ---------- Set subterráneo: corte de la tubería ----------
  const under = new THREE.Group(); under.name = 'subterraneo';
  under.position.set(UNDERGROUND_X, 0, 0);
  const dirt = M('#3a2a1e', { roughness: 1 });
  block(under, dirt, 40, 40, 1, 4, -14, -1.4, { cast: false });
  block(under, M('#2b1f16', { roughness: 1 }), 40, 1, 8, 4, -25.3, 1.5, { cast: false });
  // rocas incrustadas
  for (let i = 0; i < 70; i++) {
    const s = 0.3 + rnd() * 0.9;
    block(under, M(rnd() > 0.5 ? '#4a3626' : '#5a4634'), s, s * 0.7, 0.4, -14 + rnd() * 36, -27 + rnd() * 27, -0.9, { cast: false });
  }
  const pipeMat = new THREE.MeshStandardMaterial({ color: '#8a949c', metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide });
  const R = 0.58;
  const vPipe = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 23, 24, 1, true, Math.PI / 2, Math.PI), pipeMat);
  vPipe.position.set(0, -12, 0);
  const hPipe = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 14, 24, 1, true, Math.PI / 2, Math.PI * 1.25), pipeMat);
  hPipe.rotation.z = Math.PI / 2; hPipe.position.set(6.4, -23.5, 0);
  const elbow = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 12, Math.PI / 2, Math.PI), pipeMat);
  elbow.position.set(0, -23.5, 0);
  for (const p of [vPipe, hPipe, elbow]) { p.receiveShadow = true; under.add(p); }
  for (let y = -2; y > -23; y -= 3) { // anillos de unión
    const r = new THREE.Mesh(new THREE.TorusGeometry(R + 0.04, 0.06, 6, 24, Math.PI), steel);
    r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI; r.position.set(0, y, 0); under.add(r);
  }
  // roca atascada brillante
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0),
    new THREE.MeshStandardMaterial({ color: '#58c7ff', emissive: '#1f7fd6', emissiveIntensity: 1.6, roughness: 0.4, flatShading: true }));
  rock.position.set(3, -23.45, 0);
  under.add(rock);
  const rockLight = new THREE.PointLight('#66ccff', 25, 12, 1.5);
  rockLight.position.set(3, -23, 1.2);
  under.add(rockLight);
  const pipeLight = new THREE.PointLight('#ffd9a0', 30, 30, 1.2);
  pipeLight.position.set(0, -8, 4);
  under.add(pipeLight);
  // agua estancada (aparece al empujar la roca)
  const water = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: '#3aa0ff', transparent: true, opacity: 0.75, emissive: '#0a3a7a' }));
  water.scale.set(8, 0.9, 1.0); water.position.set(8, -23.6, 0.05);
  under.add(water);
  scene.add(under);

  return {
    world, sky, skyMat, sun, hemi, colliders, well, bucket, ladder, windows: winMesh,
    machine: { group: machine, pillarL, pillarR, crossbar, clamp, sign, gauge, base: mBase },
    podium, under: { group: under, rock, rockLight, pipeLight, water },
  };
}
