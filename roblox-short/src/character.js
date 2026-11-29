// Avatar Roblox R6 ESTRICTO.
//
// Jerarquía (unidades "stud" de Roblox, el avatar mide 5.2 studs sin escalar):
//
//   avatar (Group raíz, en los pies)  <- ÚNICO lugar donde se escala: avatar.scale.set(f, f, f)
//   ├─ torso            caja 2 x 2 x 1, centro en y = 3
//   ├─ cuello           Group en (0, 4, 0)  (centro de la cara superior del torso)
//   │   └─ cabeza       caja 1.2³, desplazada +0.6 en Y (se apoya sobre el cuello)
//   ├─ hombroIzq/Der    Group en (∓1.5, 4, 0) (lados superiores del torso)
//   │   └─ brazo        caja 1 x 2 x 1, desplazada -1 en Y (cuelga del hombro)
//   └─ caderaIzq/Der    Group en (∓0.5, 2, 0) (base inferior del torso)
//       └─ pierna       caja 1 x 2 x 1, desplazada -1 en Y (cuelga de la cadera)
//
// Las poses SOLO cambian:
//   - rotation.x de hombros y caderas (nunca su posición),
//   - rotation.x / rotation.y del cuello (asentir / girar, con límites naturales).
// Por eso una extremidad gira siempre desde su articulación y nunca se separa del torso.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { getFaceTexture } from './faces.js';
import { CONFIG } from './config.js';
import { makeStrandHair, STRAND_STYLES } from './hair.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);

// Proporciones Roblox R6 (studs)
export const R6 = {
  TORSO: [2, 2, 1],
  LIMB: [1, 2, 1],
  HEAD: 1.2,
  HIP_Y: 2,          // altura de la cadera = largo de la pierna
  SHOULDER_Y: 4,     // altura del hombro = cima del torso
  HEIGHT: 5.2,       // 2 (piernas) + 2 (torso) + 1.2 (cabeza)
  WIDTH: 4,          // brazo + torso + brazo
};

export function heightFromImportance(importance) {
  return CONFIG.HEIGHT_RULE.BASE + importance * CONFIG.HEIGHT_RULE.FACTOR;
}

function hashStr(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
}

/**
 * Función constructora del avatar R6. Devuelve el grupo raíz y sus articulaciones.
 * @param {{torso: THREE.Material, brazo: THREE.Material, pierna: THREE.Material, cabeza: THREE.Material[]}} mats
 */
// Bloques con bordes redondeados (estilo Roblox moderno). Compartidos por todos los avatares.
const PI_2 = Math.PI;
const GEO = {};
function roundedGeo(w, h, d, r) {
  const k = `${w}|${h}|${d}|${r}`;
  return GEO[k] || (GEO[k] = new RoundedBoxGeometry(w, h, d, 3, r));
}

/** Textura de dos tonos para los lados de una extremidad (arriba ropa, abajo mano/zapato). */
const toneCache = new Map();
function twoToneTexture(top, bottom, bottomFrac) {
  const k = `${top}|${bottom}|${bottomFrac}`;
  if (toneCache.has(k)) return toneCache.get(k);
  const c = document.createElement('canvas');
  c.width = 8; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = top; g.fillRect(0, 0, 8, 128);
  g.fillStyle = bottom; g.fillRect(0, Math.round(128 * (1 - bottomFrac)), 8, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter; // corte limpio entre manga y mano
  toneCache.set(k, t);
  return t;
}

/** Perfil (r, y) con esquinas redondeadas: cada punto [r, y, radio] se suaviza con una curva. */
function roundProfile(pts, seg = 6) {
  const out = [];
  pts.forEach(([x, y, r], i) => {
    const P = new THREE.Vector2(x, y);
    if (!r || i === 0 || i === pts.length - 1) { out.push(P); return; }
    const da = new THREE.Vector2(pts[i - 1][0] - x, pts[i - 1][1] - y), db = new THREE.Vector2(pts[i + 1][0] - x, pts[i + 1][1] - y);
    const rr = Math.min(r, da.length() * (pts[i - 1][2] ? 0.5 : 1), db.length() * (pts[i + 1][2] ? 0.5 : 1));
    const p0 = P.clone().add(da.normalize().multiplyScalar(rr)), p1 = P.clone().add(db.normalize().multiplyScalar(rr));
    for (let k = 0; k <= seg; k++) {
      const t = k / seg, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
      out.push(new THREE.Vector2(a * p0.x + b * P.x + c * p1.x, a * p0.y + b * P.y + c * p1.y));
    }
  });
  return out;
}

/** Geometrías de la cabeza redonda (compartidas). */
let HEAD_GEOS = null;
function headGeos() {
  if (HEAD_GEOS) return HEAD_GEOS;
  const H = R6.HEAD, r = H / 2, rr = 0.3, pts = [];
  pts.push(new THREE.Vector2(0, -H / 2));
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(r - rr + Math.cos(a) * rr, -H / 2 + rr + Math.sin(a) * rr)); }
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(r - rr + Math.cos(a) * rr, H / 2 - rr + Math.sin(a) * rr)); }
  pts.push(new THREE.Vector2(0, H / 2));
  const head = new THREE.LatheGeometry(pts, 48);
  head.clearGroups(); head.addGroup(0, Infinity, 0); // todo con la piel (material 0)
  // cara: misma superficie, solo la mitad frontal, con UV proyectadas de frente (como la cara del cubo)
  const face = head.clone();
  const p = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / H + 0.5, p.getY(i) / H + 0.5);
  const idx = face.index.array, keep = [];
  for (let i = 0; i < idx.length; i += 3) { const t = [idx[i], idx[i + 1], idx[i + 2]]; if (t.every((v) => p.getZ(v) > 0.12)) keep.push(...t); }
  face.setIndex(keep); face.clearGroups();
  HEAD_GEOS = { head, face };
  return HEAD_GEOS;
}

export function crearAvatarR6(mats) {
  const avatar = new THREE.Group();

  const caja = (sx, sy, sz, mat, r = 0.12) => {
    const m = new THREE.Mesh(roundedGeo(sx, sy, sz, r), mat); // tamaño fijo con proporciones R6
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const articulacion = (x, y, hijo, offsetY) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);          // la articulación queda fija para siempre
    hijo.position.set(0, offsetY, 0); // geometría desplazada para girar desde la articulación
    g.add(hijo);
    avatar.add(g);
    return g;
  };

  const [tw, th, td] = R6.TORSO;
  const [lw, lh, ld] = R6.LIMB;

  const torso = caja(tw, th, td, mats.torso);
  torso.position.set(0, R6.HIP_Y + th / 2, 0);
  avatar.add(torso);

  // Cabeza clásica de Roblox: cilindro de bordes muy redondeados; la cara es una calcomanía proyectada al frente.
  const { head, face } = headGeos();
  const cabeza = new THREE.Mesh(head, mats.cabeza);
  cabeza.castShadow = true; cabeza.receiveShadow = true;
  const cara = new THREE.Mesh(face, mats.cabeza[4]);
  cara.scale.setScalar(1.004); cara.receiveShadow = true;
  cabeza.add(cara);
  const cuello = articulacion(0, R6.SHOULDER_Y, cabeza, R6.HEAD / 2);

  const brazoIzq = caja(lw, lh, ld, mats.brazo);
  const brazoDer = caja(lw, lh, ld, mats.brazo);
  const hombroIzq = articulacion(-(tw / 2 + lw / 2), R6.SHOULDER_Y, brazoIzq, -lh / 2);
  const hombroDer = articulacion(tw / 2 + lw / 2, R6.SHOULDER_Y, brazoDer, -lh / 2);

  const piernaIzq = caja(lw, lh, ld, mats.pierna);
  const piernaDer = caja(lw, lh, ld, mats.pierna);
  const caderaIzq = articulacion(-lw / 2, R6.HIP_Y, piernaIzq, -lh / 2);
  const caderaDer = articulacion(lw / 2, R6.HIP_Y, piernaDer, -lh / 2);

  return {
    avatar, torso, cabeza, cuello,
    brazoIzq, brazoDer, hombroIzq, hombroDer,
    piernaIzq, piernaDer, caderaIzq, caderaDer,
  };
}

const NECK_LIMIT_X = 0.6;  // asentir
const NECK_LIMIT_Y = 1.0;  // girar

export class R6Character {
  /**
   * @param {object} o name, height (o importance), skin, shirt, pants, glasses, ghost, crown, broom
   */
  constructor(o) {
    this.name = o.name;
    this.baseHeight = o.height ?? heightFromImportance(o.importance ?? 1);
    this.skin = o.skin ?? '#f5cd30';
    this.opts = { glasses: !!o.glasses };
    this.ghost = !!o.ghost;
    this.expression = 'classic';
    this.forceBlink = false;
    this.blinkPhase = hashStr(this.name) * 10;
    this.blinkPeriod = this.baseBlinkPeriod = 2.6 + hashStr(this.name + 'p') * 1.8;

    const base = { roughness: 0.62, transparent: this.ghost, opacity: this.ghost ? 0.33 : 1, depthWrite: !this.ghost };
    const mat = (c) => new THREE.MeshStandardMaterial({ color: c, ...base });
    const tex = (t) => new THREE.MeshStandardMaterial({ map: t, ...base });
    const shirt = o.shirt ?? '#2f80ed', pants = o.pants ?? '#1b3a6b', shoes = o.shoes ?? '#26272b';
    const mSkin = mat(this.skin), mShirt = mat(shirt), mPants = mat(pants), mShoes = mat(shoes);
    this.mFace = new THREE.MeshStandardMaterial({ map: getFaceTexture(this.skin, 'neutral', false, this.opts), ...base });
    // Brazos: manga (color de camisa) y mano (piel) en el mismo bloque. Piernas: pantalón y zapato.
    const mArmSide = tex(twoToneTexture(shirt, this.skin, 0.27));
    const mLegSide = tex(twoToneTexture(pants, shoes, 0.13));
    // Orden de materiales de la caja: +x, -x, +y (arriba), -y (abajo), +z (frente), -z
    const r = crearAvatarR6({
      torso: mShirt,
      brazo: [mArmSide, mArmSide, mShirt, mSkin, mArmSide, mArmSide],
      pierna: [mLegSide, mLegSide, mPants, mShoes, mLegSide, mLegSide],
      cabeza: [mSkin, mSkin, mSkin, mSkin, this.mFace, mSkin],
    });
    Object.assign(this, r);
    this.root = r.avatar;
    this.root.name = this.name;
    for (const b of this.blocks) {
      b.userData.character = this;
      if (this.ghost) b.castShadow = false;
    }

    if (o.hair) {
      if (STRAND_STYLES.includes(o.hairStyle)) { this.hair = makeStrandHair(o.hair, o.hairStyle, o.name, { ghost: this.ghost }); this.cuello.add(this.hair); }
      else this.hair = this._makeHair(o.hair, o.name, o.hairStyle);
    }
    if (o.glowFace) { // cara que brilla en la oscuridad (criatura bajo la cama)
      this.mFace.emissive = new THREE.Color('#ffffff');
      this.mFace.emissiveIntensity = o.glowFace;
      this.mFace.emissiveMap = this.mFace.map;
    }
    if (o.crown) this.crown = this._makeCrown();
    if (o.broom) this.broom = this._makeBroom();

    this.setHeight(this.baseHeight);
  }

  get blocks() { return [this.cabeza, this.torso, this.brazoIzq, this.brazoDer, this.piernaIzq, this.piernaDer]; }

  /** Escala UNIFORME del avatar completo para que mida H unidades. Las proporciones R6 no cambian. */
  setHeight(H) {
    this.height = H;
    const f = H / R6.HEIGHT;
    this.scale = f;
    this.root.scale.set(f, f, f);
    // medidas en unidades del mundo (útiles para colocar al personaje)
    this.dims = { H, f, L: R6.HIP_Y * f, shoulder: R6.SHOULDER_Y * f, head: R6.HEAD * f, width: R6.WIDTH * f, reach: (R6.SHOULDER_Y + R6.LIMB[1]) * f };
  }

  headWorld(target = new THREE.Vector3()) {
    this.root.updateMatrixWorld(true);
    return this.cabeza.getWorldPosition(target);
  }

  _makeCrown() {
    const g = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: '#ffc928', metalness: 0.8, roughness: 0.3, emissive: '#5a3a00' });
    const add = (sx, sy, sz, x, y, z, m = gold) => { const b = new THREE.Mesh(BOX, m); b.scale.set(sx, sy, sz); b.position.set(x, y, z); b.castShadow = true; g.add(b); };
    add(1.1, 0.26, 1.1, 0, 0.13, 0);
    for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) add(0.24, 0.36, 0.24, x, 0.42, z);
    add(0.22, 0.16, 0.06, 0, 0.14, 0.56, new THREE.MeshStandardMaterial({ color: '#e0245e', emissive: '#7a0020' }));
    g.position.set(0, R6.HEAD + (this.hair ? 0.3 : 0), 0); // sobre la cabeza (o el pelo), hija del cuello
    this.cuello.add(g);
    return g;
  }

  /**
   * Pelo de bloques por capas (accesorio, hijo del cuello). Tres tonos (raíz, medio, reflejo) y brillo tipo "sheen".
   * Estilos: 'curly' (despeinado con flequillo), 'long' (melena por capas), 'bun' (moño con raya al medio),
   * y los de tipo hongo (ver _makeMushroomHair): 'hongo', 'hongo_largo', 'hongo_chongo', 'hongo_copete'.
   */
  _makeHair(color, seedName, style = 'hongo') { // por defecto: pelo tipo hongo (preferencia del usuario)
    const g = new THREE.Group();
    const c = new THREE.Color(color);
    const gh = { transparent: this.ghost, opacity: this.ghost ? 0.33 : 1, depthWrite: !this.ghost };
    if (style.startsWith('hongo')) { this._makeMushroomHair(g, c, gh, style); this.cuello.add(g); return g; }
    const hairMat = (col) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.55, sheen: 0.6, sheenRoughness: 0.4, sheenColor: col.clone().lerp(new THREE.Color('#ffffff'), 0.2), clearcoat: 0.15, clearcoatRoughness: 0.5, ...gh });
    const dark = hairMat(c.clone().multiplyScalar(0.62));
    const main = hairMat(c);
    const light = hairMat(c.clone().lerp(new THREE.Color('#c08a5a'), 0.12).multiplyScalar(1.12));
    const H = R6.HEAD;
    let s = hashStr(seedName + 'hair') * 1000;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const piece = (w, h, d, x, y, z, rx = 0, rz = 0, m = main, ry = 0) => {
      const p = new THREE.Mesh(roundedGeo(+w.toFixed(3), +h.toFixed(3), +d.toFixed(3), +(Math.min(w, h, d) * 0.38).toFixed(3)), m);
      p.position.set(x, y, z); p.rotation.set(rx, ry, rz);
      p.castShadow = !this.ghost; g.add(p);
      return p;
    };
    if (style === 'long' || style === 'bun') {
      // casquete y nuca
      piece(1.38, 0.4, 1.4, 0, H + 0.04, -0.03, 0, 0, main);
      piece(1.36, 0.95, 0.3, 0, H - 0.4, -0.58, 0, 0, dark);
      // raya al medio: dos mitades del flequillo que caen hacia los lados enmarcando la cara
      piece(0.7, 0.3, 0.26, -0.33, H - 0.06, 0.56, 0.18, 0.28, main);
      piece(0.7, 0.3, 0.26, 0.33, H - 0.06, 0.56, 0.18, -0.28, main);
      piece(0.08, 0.06, 0.2, 0, H + 0.04, 0.6, 0, 0, dark); // raya
      // laterales (delante de las orejas, sin tapar la cara)
      const sideLen = style === 'long' ? 1.55 : 0.95;
      for (const sx of [-1, 1]) {
        piece(0.26, sideLen, 1.12, sx * 0.67, H - 0.08 - sideLen / 2, 0.0, 0, sx * 0.04, main);
        piece(0.2, sideLen * 0.7, 0.3, sx * 0.72, H - 0.2 - sideLen * 0.35, 0.38, 0, sx * 0.06, light); // mechón delantero
      }
      if (style === 'long') {
        // espalda por capas, con puntas de distinto largo
        piece(1.42, 1.5, 0.28, 0, H - 0.95, -0.62, 0.04, 0, main);
        for (let i = 0; i < 5; i++) {
          const x = -0.56 + i * 0.28, len = 0.5 + rnd() * 0.35;
          piece(0.3, len, 0.24, x, H - 1.7 - len / 2 + 0.25, -0.62 + (i % 2) * 0.03, 0.05, (rnd() - 0.5) * 0.12, i % 2 ? dark : main);
        }
      } else {
        // moño alto atrás, con una liga
        piece(0.62, 0.55, 0.6, 0, H + 0.12, -0.62, -0.35, 0, main);
        piece(0.5, 0.4, 0.5, 0.06, H + 0.28, -0.7, -0.5, 0.3, light);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 8, 20), new THREE.MeshStandardMaterial({ color: '#7d2d4a', roughness: 0.6 }));
        band.position.set(0, H + 0.02, -0.55); band.rotation.x = PI_2 * 0.75; g.add(band);
        // mechones sueltos
        piece(0.14, 0.55, 0.12, -0.6, H - 0.55, 0.5, 0.1, 0.12, light);
        piece(0.14, 0.5, 0.12, 0.6, H - 0.5, 0.5, 0.1, -0.15, main);
      }
      this.cuello.add(g);
      return g;
    }
    // 'curly': despeinado. Casquete, nuca, patillas, flequillo en mechones y copete inclinado.
    piece(1.32, 0.34, 1.32, 0, H + 0.04, -0.03, 0, 0, dark);
    piece(1.32, 0.78, 0.3, 0, H - 0.3, -0.56, 0, 0, dark);
    for (const sx of [-1, 1]) piece(0.22, 0.6, 0.72, sx * 0.63, H - 0.16, -0.26, 0, 0, dark); // patillas hacia atrás: no tapan los ojos de perfil
    // flequillo: 4 mechones que caen sobre la frente
    [[-0.42, 0.2, 0.3], [-0.14, 0.32, -0.15], [0.16, 0.28, -0.35], [0.43, 0.22, -0.45]].forEach(([x, len, rz], i) => {
      piece(0.34, 0.2 + len * 0.4, 0.22, x, H + 0.07 - len * 0.2, 0.58, 0.32, rz, i % 2 ? main : light);
    });
    // copete: mechones altos inclinados hacia un lado (barrido), en dos capas
    const tufts = [[-0.45, 0.35], [-0.18, 0.42], [0.1, 0.44], [0.38, 0.36], [-0.4, 0.0], [-0.1, 0.04], [0.2, 0.02], [0.45, -0.02], [-0.32, -0.38], [0.0, -0.4], [0.32, -0.36]];
    tufts.forEach(([x, z], i) => {
      const w = 0.38 + rnd() * 0.08, h = 0.42 + rnd() * 0.16;
      const front = z > 0.3 ? 0.12 : z < -0.3 ? -0.25 : 0.08;
      piece(w, h, w * 0.9, x, H + 0.3 + rnd() * 0.1 - (z < -0.3 ? 0.08 : 0), z, front + (rnd() - 0.5) * 0.3, -0.35 - x * 0.5 + (rnd() - 0.5) * 0.25, i % 3 === 0 ? light : i % 3 === 1 ? main : dark, (rnd() - 0.5) * 0.6);
    });
    // puntas pequeñas que sobresalen (textura de "rizo")
    for (let i = 0; i < 4; i++) {
      const a = rnd() * Math.PI * 2;
      piece(0.2, 0.24, 0.2, Math.cos(a) * 0.5, H + 0.5 + rnd() * 0.12, Math.sin(a) * 0.4, (rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.8, light);
    }
    this.cuello.add(g);
    return g;
  }

  /**
   * Pelo tipo "hongo": un casco liso y redondeado, sin mechones, con flequillo recto arriba de las cejas y
   * laterales que enmarcan la cara (la ventana de la cara queda libre: nunca tapa los ojos).
   *   'hongo'        corto, los lados llegan a la altura de la boca
   *   'hongo_largo'  melena lisa hasta la quijada
   *   'hongo_chongo' melena + chongo redondo arriba
   *   'hongo_copete' corto + copete de bloques arriba
   * Se arma con dos piezas de revolución que comparten el mismo perfil de arriba (no se nota la unión):
   * el frente (solo el flequillo) y el resto (casquete, lados y nuca), con tapas planas en los bordes de la cara.
   */
  _makeMushroomHair(g, color, gh, style) {
    const H = R6.HEAD, TAU = Math.PI * 2;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...gh });
    const capMat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide, ...gh });
    const add = (geo, m = mat) => { const mesh = new THREE.Mesh(geo, m); mesh.castShadow = !this.ghost; mesh.receiveShadow = true; g.add(mesh); return mesh; };
    const R = 0.7, BANG = 1.0, TOP = H + 0.12, WIN = 0.9;        // radio, altura del flequillo, cima, medio ancho de la ventana (rad)
    const long = style === 'hongo_largo' || style === 'hongo_chongo';
    const bottom = long ? 0.08 : 0.36, flare = long ? 0.045 : 0.025; // la melena se abre un poco abajo (forma de campana)
    const upper = [[R, BANG + 0.06, 0], [R, TOP, 0.34], [0, TOP, 0]]; // perfil común (casquete)
    const front = roundProfile([[0.55, BANG, 0], [R, BANG, 0.03], ...upper]);
    const back = roundProfile([[0.57, BANG, 0], [0.57, bottom, 0.04], [R + flare, bottom, 0.07], ...upper]);
    add(new THREE.LatheGeometry(front, 18, -WIN, 2 * WIN));
    add(new THREE.LatheGeometry(back, 64, WIN, TAU - 2 * WIN));
    // tapas planas donde los lados terminan junto a la cara
    const k = back.findIndex((p) => Math.abs(p.x - R) < 1e-6 && Math.abs(p.y - (BANG + 0.06)) < 1e-6);
    const shape = new THREE.Shape(back.slice(0, k + 1));
    for (const phi of [WIN, TAU - WIN]) { const e = add(new THREE.ShapeGeometry(shape, 6), capMat); e.rotation.y = phi - Math.PI / 2; }
    if (style === 'hongo_chongo') {
      const bun = add(new THREE.SphereGeometry(0.4, 40, 24)); bun.position.set(0, TOP + 0.26, -0.1); bun.scale.set(1, 0.94, 1);
    }
    if (style === 'hongo_copete') {
      // copete de tres bloques que sale de la coronilla y se inclina hacia el frente
      const block = (w, h, d, x, y, z, rx, rz) => { const b = add(roundedGeo(w, h, d, 0.1)); b.position.set(x, y, z); b.rotation.set(rx, 0, rz); };
      block(0.36, 0.62, 0.4, -0.2, TOP + 0.16, 0.12, 0.5, 0.25);
      block(0.4, 0.74, 0.42, 0.04, TOP + 0.22, 0.06, 0.4, -0.05);
      block(0.34, 0.58, 0.38, 0.26, TOP + 0.14, 0.0, 0.34, -0.38);
    }
  }

  _makeBroom() {
    const g = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: '#8b5a2b', roughness: 0.8 });
    const straw = new THREE.MeshStandardMaterial({ color: '#d9b44a', roughness: 0.9 });
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.6, 6), wood);
    stick.position.set(0, -2.0, 0.65);
    const head = new THREE.Mesh(BOX, straw);
    head.scale.set(1.3, 0.6, 0.35); head.position.set(0, -3.75, 0.65);
    g.add(stick, head);
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    this.hombroDer.add(g); // la escoba va en la mano: gira con el hombro
    return g;
  }

  /** Estado neutro (cada fotograma). Solo toca transformaciones de la raíz y rotaciones de articulaciones. */
  reset() {
    this.root.visible = true;
    this.root.position.set(0, 0, 0);
    this.root.rotation.set(0, 0, 0);
    for (const j of [this.cuello, this.hombroIzq, this.hombroDer, this.caderaIzq, this.caderaDer]) j.rotation.set(0, 0, 0);
    this.expression = 'classic';
    this.forceBlink = false;
    this.blinkPeriod = this.baseBlinkPeriod;
    if (this.crown) this.crown.visible = false;
    if (this.broom) this.broom.visible = false;
    if (this.height !== this.baseHeight) this.setHeight(this.baseHeight);
  }

  place(x, y, z, faceX, faceZ) {
    this.root.position.set(x, y, z);
    if (faceX !== undefined) this.faceTowards(faceX, faceZ);
    return this;
  }

  faceTowards(x, z) {
    this.root.rotation.y = Math.atan2(x - this.root.position.x, z - this.root.position.z);
    return this;
  }

  // ---- Articulaciones: solo rotación ----
  brazos(izq, der) { this.hombroIzq.rotation.x = izq; this.hombroDer.rotation.x = der; }
  piernas(izq, der) { this.caderaIzq.rotation.x = izq; this.caderaDer.rotation.x = der; }
  /** Cabeza: asentir (x, + = abajo) y girar (y). Con límites para que nunca quede en diagonal extraña. */
  cabezaRot(x = 0, y = 0) {
    this.cuello.rotation.set(
      THREE.MathUtils.clamp(x, -NECK_LIMIT_X, NECK_LIMIT_X),
      THREE.MathUtils.clamp(y, -NECK_LIMIT_Y, NECK_LIMIT_Y),
      0,
    );
  }
  lookUp(a) { this.cabezaRot(-a, this.cuello.rotation.y); }
  lookDown(a) { this.cabezaRot(a, this.cuello.rotation.y); }
  turnHead(a) { this.cabezaRot(this.cuello.rotation.x, a); }

  /**
   * Poses: modifican SOLO hombroX/caderaX.rotation.x (y el cuello en x/y).
   * Rotación x negativa = extremidad hacia delante/arriba.
   */
  pose(name, t = 0, k = 1) {
    const s = Math.sin, PI = Math.PI;
    const B = (l, r) => this.brazos(l * k, r * k);
    const P = (l, r) => this.piernas(l * k, r * k);
    switch (name) {
      case 'idle': B(s(t * 1.7) * 0.05, -s(t * 1.7) * 0.05); break;
      case 'walk': { const w = s(t * 9) * 0.7; P(w, -w); B(-w, w); break; }
      case 'run': { const w = s(t * 14); P(w, -w); B(-w, w); break; }
      case 'point': B(0, -PI / 2); break;
      case 'pointUp': B(0, -PI * 0.8); break;
      case 'pointDown': B(0, -PI / 3.2); this.lookDown(0.35 * k); break;
      case 'armsUp': B(-PI * 0.95, -PI * 0.95); break;
      case 'armsOpen': B(-PI * 0.7, -PI * 0.7); break;            // brazos en alto, imponente
      case 'cover': B(-PI * 0.8, -PI * 0.8); this.lookDown(0.3 * k); break;
      case 'headHands': B(-PI, -PI); break;
      case 'push': B(-PI / 2, -PI / 2); P(0.45, -0.35); break;
      case 'hold': B(-PI * 0.42, -PI * 0.42); break;
      case 'sweep': { const w = s(t * 6) * 0.35; B(-0.45 + w, -0.45 + w); this.lookDown(0.35 * k); break; }
      case 'kneel':
        // Sin rodillas: las piernas giran hacia atrás desde la cadera y la RAÍZ baja hasta que tocan el suelo.
        P(PI / 2, PI / 2);
        this.root.position.y -= (R6.HIP_Y - R6.LIMB[2] / 2) * this.scale * k;
        this.lookDown(0.35 * k); B(-0.25, -0.25); break;
      case 'sit':
        P(-PI / 2, -PI / 2); break;
      case 'kick': { const w = s(t * 16) * 0.6; this.piernas(w, -w); break; }
      case 'flail': { const w = s(t * 13) * 0.5; this.brazos(-0.3 + w, -0.3 - w); break; }
      case 'fly': B(-PI * 0.9, -PI * 0.9); P(0.15, -0.15); break;
      case 'stretch': B(-PI, -PI); this.lookUp(0.25 * k); break;
      case 'defeated': B(0.1, 0.1); this.lookDown(0.45 * k); break;
      default: break;
    }
  }

  updateFace(T) {
    const ph = (T + this.blinkPhase) % this.blinkPeriod;
    const blink = this.forceBlink || ph < 0.13;
    const tex = getFaceTexture(this.skin, this.expression, blink, this.opts);
    if (this.mFace.map !== tex) {
      this.mFace.map = tex;
      if (this.mFace.emissiveMap) this.mFace.emissiveMap = tex;
      this.mFace.needsUpdate = true;
    }
  }
}
