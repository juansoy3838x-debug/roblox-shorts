// Configuración global del render.
export const CONFIG = {
  WIDTH: 1080,
  HEIGHT: 1920,
  FPS: 60,
  // Duración de la locución (audio/narracion.mp3 = 53.52 s).
  // Los 29 planos del guion (pensados a 1.5 s para 43 s) se reparten
  // proporcionalmente sobre esta duración. Cambia este valor si cambias el audio.
  AUDIO_DURATION: 53.52,
  // Unidad del mundo = 1 "metro". El protagonista mide < 1 unidad.
  // Regla del pueblo: altura = BASE + importancia * FACTOR.
  HEIGHT_RULE: { BASE: 1.2, FACTOR: 0.8 },
  CAMERA_FOV: 55,
  SHADOW_MAP: 4096,
};

export const TOTAL_FRAMES = Math.round(CONFIG.AUDIO_DURATION * CONFIG.FPS);

// Generador pseudoaleatorio con semilla (render determinista fotograma a fotograma).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t) => t * t * t;
export const linear = (t) => t;
