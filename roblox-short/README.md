# El pueblo de los altos — escena procedural estilo Roblox (Three.js)

Short vertical 1080x1920 a 60 FPS, sin Roblox Studio ni assets externos. Three.js corre en un Chrome sin ventana (Puppeteer) y cada fotograma se guarda como PNG.

## Historias
Cada historia vive en `src/stories/<id>.js`: reparto, escenario, planos, subtítulos y efectos de sonido.
- `pueblo`: «El pueblo de los altos» (`audio/narracion.mp3`, 53,5 s).
- `llamada`: «La llamada de mi hermana desaparecida» (`audio/llamada.mp3`, 33,3 s). Es de terror nocturno, con subtítulos sincronizados, vista de mirilla con ojo de pez y final en pantalla dividida.

Se elige con `--story` en los comandos y con `?story=` en el visor. Para la historia de terror:
```
node render.js --story llamada --gpu --mux --sfx
```
El resultado es `video_llamada.mp4`.

## Instalación
```
npm install
npx puppeteer browsers install chrome
```

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run preview` | Visor interactivo en http://localhost:8123 (con audio y línea de tiempo) |
| `npm run check` | Informe del *camera check* plano por plano (sin renderizar) |
| `node render.js --gpu` | Render completo → `frames/frame_00000.png` … (≈12 min con GPU) |
| `node render.js` | Igual, con SwiftShader (por software: ≈40 min, pero estable en cualquier PC) |
| `node render.js --gpu --mux --boom` | Render + `video.mp4` con la narración y un *low boom* en el plano 2 |
| `--start N --end M --every K` | Rango o muestreo de fotogramas |

## Estructura
- `src/character.js`: `crearAvatarR6()` arma un avatar R6 estricto de **6 cajas** con proporciones Roblox (torso 2×2×1, brazos y piernas 1×2×1, cabeza 1.2³; 5.2 studs de alto).
  - Cada brazo y pierna vive dentro de un `Group` colocado en su articulación (hombros a los lados superiores del torso, caderas en la base). Su geometría está desplazada −1 en Y, así que gira desde la articulación sin despegarse del torso.
  - La cabeza cuelga de un grupo `cuello` fijo sobre el torso; solo asiente (x) o gira (y), con límites.
  - El tamaño se cambia con `avatar.scale.set(f, f, f)` en la raíz (`setHeight(H)` usa `f = H / 5.2`). La altura sigue la regla `BASE + importancia × FACTOR`; Nico mide 0.8.
  - Las poses solo cambian `hombroIzq/hombroDer/caderaIzq/caderaDer.rotation.x` (y el cuello); nunca posiciones.
  - Corona y escoba son accesorios aparte, hijos del cuello y del hombro.
- `src/faces.js`: caras en Canvas 2D con 9 expresiones (neutral, scared, smile, sad, sleepy, angry, determined, strain, wink) y parpadeo determinista.
- `src/village.js`: calle, aceras, plaza, casas altas con ventanas emisivas (instanciadas), farolas, árboles cúbicos, pozo, máquina estiradora, podio, escalera y el set subterráneo de la tubería. Incluye una luz direccional con sombras PCF suaves, un cielo degradado y niebla.
- `src/shots.js`: los 29 planos del guion. Cada uno define su palabra detonante, su sujeto, `setup()` y una cámara con `from` y `to`. La cámara puede hacer *tracking* (`follow`) u órbita (`orbit`).
- `src/cameraCheck.js`: validación por raycasting. Detecta si la cámara está **dentro** de un sólido (el primer impacto es una cara interior) o **tapada** (algún gigante o pared entre la cámara y el sujeto). Si falla, busca la posición válida más cercana y la usa.
- `src/director.js`: aplica el plano activo según el tiempo T. El render es determinista y no depende del fotograma anterior.
- `src/config.js`: resolución, FPS y duración del audio. Los planos se reparten por igual sobre `AUDIO_DURATION`.
