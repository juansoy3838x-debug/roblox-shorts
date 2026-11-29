# Roblox Shorts animados (Three.js)

These are vertical Roblox-style Shorts: 1080x1920, 60 FPS, narrated in Spanish. They are made with the Three.js and puppeteer pipeline in `roblox-short/`.
- The user writes in Spanish, so reply in Spanish.
- Each story lives in `roblox-short/src/stories/<name>.js`. Its audio is `roblox-short/audio/<name>.mp3`.

## Setup on a new PC
- Install Node.js and ffmpeg.
- Run `cd roblox-short && npm install`.
- Rendering needs a GPU (`--gpu`). In a cloud session without a GPU, render only test frames or leave it out.

## Rendering
- Run `node render.js --story NAME --gpu --nocaps --out frames_NAME [--start a --end b | --frames a,b,c]`. Render the video in two halves running in parallel.
- Mux the frames with the audio:
  `ffmpeg -framerate 60 -i frames_NAME/frame_%05d.png -i audio/NAME.mp3 -map 0:v -map 1:a -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p -c:a aac -b:a 320k -shortest -movflags +faststart video_NAME_limpio.mp4`
- Before the full render, check a contact sheet of test frames (one per shot).
- After delivering, delete the frames and test images.

## User preferences
- **Clean video only:** deliver only `video_X_limpio.mp4` (rendered with `--nocaps`). No captioned version and no JSON.
- **No compression:** don't re-encode the video to make it smaller. If it is too big to send, copy it to the Desktop.
- **No split screen:** every shot is a single full-frame image. Cut between shots instead of dividing the frame.
- **Faces:**
  - The default face is the classic basic Roblox smiley: expression `'classic'` in `src/faces.js`.
  - Every other expression uses the same simple line-art style: no cheeks, teeth or eye bags.
  - Hair never covers the eyes.
- **Hair:**
  - Use the hongo styles from `_makeMushroomHair` in `src/character.js`: `hongo` (default, men and boys), `hongo_largo` (women), `hongo_chongo` (moms), `hongo_copete` (kids).
  - Never use `models/aisha_np.glb`.
- **Look:**
  - Use Three.js, not Blender.
  - Natural, moderately saturated colors; matte materials; little glow.
  - Heads are the round Roblox head, never a cube.
  - Night scenes must stay clear and readable: blue moonlight, not near-black.
- **No 2D overlays:** don't add 2D overlay graphics, and don't use motion-graphics skills.
- **Audio without a script:** transcribe it with faster-whisper, model "small". Decode with ffmpeg to 16 kHz mono first, because whisper's built-in decoder fails.
