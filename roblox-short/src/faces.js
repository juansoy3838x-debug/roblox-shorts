// Texturas faciales procedurales (Canvas 2D -> CanvasTexture).
// Expresiones: neutral, scared, smile, sad, sleepy, angry, determined, strain, wink.
// Cada expresión tiene variante "parpadeo" (ojos cerrados).
import * as THREE from 'three';

const cache = new Map();
const SIZE = 256;

function eyesOpen(ctx, y, rx, ry, scared = false) {
  for (const x of [88, 168]) {
    ctx.fillStyle = scared ? '#fff' : '#111';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    if (scared) {
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#111';
      ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(x, y + 2, rx * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x - rx * 0.3, y - ry * 0.35, rx * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function eyeClosed(ctx, x, y, w = 22) {
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x, y + 10, x + w, y);
  ctx.stroke();
}

function brows(ctx, kind) {
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  const L = 88, R = 168, y = 70;
  ctx.beginPath();
  if (kind === 'up') { // susto: cejas arqueadas hacia arriba
    ctx.moveTo(L - 24, y - 4); ctx.quadraticCurveTo(L, y - 22, L + 22, y - 10);
    ctx.moveTo(R - 22, y - 10); ctx.quadraticCurveTo(R, y - 22, R + 24, y - 4);
  } else if (kind === 'angry') { // enfado/decisión: en V
    ctx.moveTo(L - 22, y - 10); ctx.lineTo(L + 22, y + 6);
    ctx.moveTo(R - 22, y + 6); ctx.lineTo(R + 22, y - 10);
  } else if (kind === 'soft') { // cejas cortas y suaves (estilo Roblox clásico)
    ctx.lineWidth = 6;
    ctx.moveTo(L - 16, y + 2); ctx.quadraticCurveTo(L, y - 8, L + 16, y + 2);
    ctx.moveTo(R - 16, y + 2); ctx.quadraticCurveTo(R, y - 8, R + 16, y + 2);
  } else if (kind === 'sad') {
    ctx.moveTo(L - 22, y + 6); ctx.lineTo(L + 22, y - 8);
    ctx.moveTo(R - 22, y - 8); ctx.lineTo(R + 22, y + 6);
  }
  ctx.stroke();
}

/** Cara siniestra, en el mismo estilo básico que las demás: ojos negros redondos sin brillo (mirada vacía), cejas en V y sonrisa ancha de una sola línea. */
function drawCreepy(ctx) {
  const ey = 108;
  ctx.fillStyle = '#111';
  for (const x of [88, 168]) { ctx.beginPath(); ctx.ellipse(x, ey, 15, 15, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#111'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(66, 64); ctx.lineTo(108, 80); ctx.moveTo(190, 64); ctx.lineTo(148, 80); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, 158); ctx.quadraticCurveTo(128, 222, 192, 158); ctx.stroke();
}

function drawFace(ctx, skin, expr, blink, opts) {
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, SIZE, SIZE);
  const ey = 108;
  const closedAll = (blink && expr !== 'creepy') || expr === 'sleepy';

  // Caras especiales de la historia de terror
  if (expr === 'creepy') { drawCreepy(ctx); return; }
  // Cara básica de Roblox: dos ojos ovalados negros y una sonrisa simple (sin cejas, dientes ni mejillas)
  if (expr === 'classic') {
    ctx.fillStyle = '#111';
    if (blink) { eyeClosed(ctx, 92, ey + 4); eyeClosed(ctx, 164, ey + 4); }
    else for (const x of [92, 164]) { ctx.beginPath(); ctx.ellipse(x, ey + 4, 12, 23, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#111'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(78, 160); ctx.quadraticCurveTo(128, 214, 178, 160); ctx.stroke();
    if (opts.glasses) { ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(92, ey, 32, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(164, ey, 32, 0, Math.PI * 2); ctx.stroke(); }
    return;
  }
  if (expr === 'cry' && !blink) {
    // ojos húmedos con brillo grande, cejas tristes, lágrimas, boca temblorosa
    for (const x of [88, 168]) {
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 5, ey - 4, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 5, ey + 9, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (expr === 'cry') {
    if (blink) { eyeClosed(ctx, 88, ey); eyeClosed(ctx, 168, ey); }
    brows(ctx, 'sad');
    ctx.fillStyle = 'rgba(90,170,255,0.9)';
    for (const x of [76, 180]) { ctx.beginPath(); ctx.moveTo(x - 6, ey + 18); ctx.quadraticCurveTo(x - 10, 180, x - 2, 228); ctx.lineTo(x + 8, 228); ctx.quadraticCurveTo(x + 4, 180, x + 6, ey + 18); ctx.fill(); }
    ctx.strokeStyle = '#111'; ctx.fillStyle = '#3a0d0d'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(100, 192); ctx.quadraticCurveTo(114, 168, 128, 180); ctx.quadraticCurveTo(142, 168, 156, 192); ctx.quadraticCurveTo(128, 206, 100, 192); ctx.fill(); ctx.stroke();
    return;
  }

  // Ojos
  if (expr === 'wink') {
    eyesOpen(ctx, ey, 14, 22);
    ctx.clearRect(140, 70, 70, 70); ctx.fillStyle = skin; ctx.fillRect(140, 70, 70, 70); // tapa ojo derecho (también sin fondo)
    eyeClosed(ctx, 168, ey);
  } else if (closedAll) {
    eyeClosed(ctx, 88, ey); eyeClosed(ctx, 168, ey);
  } else if (expr === 'scared') {
    eyesOpen(ctx, ey, 24, 28, true);
  } else if (expr === 'strain') {
    ctx.strokeStyle = '#111'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const [x, d] of [[88, 1], [168, -1]]) { // ojos ">" "<"
      ctx.beginPath();
      ctx.moveTo(x - 18 * d, ey - 16); ctx.lineTo(x + 14 * d, ey); ctx.lineTo(x - 18 * d, ey + 16);
      ctx.stroke();
    }
  } else {
    eyesOpen(ctx, ey, 14, 22);
  }

  // Cejas
  if (expr === 'scared') brows(ctx, 'up');
  if (expr === 'angry' || expr === 'determined' || expr === 'evil') brows(ctx, 'angry');
  if (expr === 'sad') brows(ctx, 'sad');
  if (expr === 'neutral' || expr === 'smile' || expr === 'wink') brows(ctx, 'soft');

  // Mejillas
  if (expr === 'strain') { // sonrisa y guiño van sin mejillas (estilo básico)
    ctx.fillStyle = 'rgba(230,40,40,0.75)';
    ctx.beginPath(); ctx.ellipse(56, 150, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(200, 150, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Boca
  ctx.strokeStyle = '#111'; ctx.fillStyle = '#111';
  ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath();
  switch (expr) {
    case 'scared':
      ctx.ellipse(128, 178, 18, 24, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'sleepy':
      ctx.ellipse(128, 178, 14, 18, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'smile': case 'wink': // sonrisa básica de una línea, sin dientes
      ctx.moveTo(90, 164); ctx.quadraticCurveTo(128, 208, 166, 164); ctx.stroke(); break;
    case 'evil': // sonrisa torcida, malvada
      ctx.moveTo(92, 168); ctx.quadraticCurveTo(136, 196, 174, 150); ctx.stroke(); break;
    case 'sad':
      ctx.moveTo(96, 190); ctx.quadraticCurveTo(128, 162, 160, 190); ctx.stroke(); break;
    case 'angry':
      ctx.moveTo(98, 186); ctx.quadraticCurveTo(128, 170, 158, 186); ctx.stroke(); break;
    case 'determined':
      ctx.moveTo(102, 180); ctx.lineTo(154, 176); ctx.stroke(); break;
    case 'strain':
      ctx.fillRect(96, 166, 64, 26);
      ctx.fillStyle = '#fff'; ctx.fillRect(100, 170, 56, 18);
      ctx.strokeStyle = '#111'; ctx.lineWidth = 3;
      for (let x = 110; x < 156; x += 10) { ctx.beginPath(); ctx.moveTo(x, 170); ctx.lineTo(x, 188); ctx.stroke(); }
      break;
    default: // neutral
      ctx.moveTo(100, 172); ctx.quadraticCurveTo(128, 192, 156, 172); ctx.stroke();
  }

  if (opts.glasses) {
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(88, ey, 32, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(168, ey, 32, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(120, ey); ctx.lineTo(136, ey); ctx.stroke();
  }
}

/** Dibuja una cara en un lienzo nuevo de size x size (para exportar). skin 'transparent' = calcomanía sin fondo. */
export function drawFaceCanvas(skin, expr, blink = false, opts = {}, size = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.scale(size / SIZE, size / SIZE);
  drawFace(ctx, skin, expr, blink, opts);
  return canvas;
}

export function getFaceTexture(skin, expr, blink, opts = {}) {
  const key = `${skin}|${expr}|${blink ? 1 : 0}|${opts.glasses ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  drawFace(canvas.getContext('2d'), skin, expr, blink, opts);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

export const EXPRESSIONS = ['classic', 'neutral', 'scared', 'smile', 'sad', 'sleepy', 'angry', 'determined', 'strain', 'wink', 'evil'];
