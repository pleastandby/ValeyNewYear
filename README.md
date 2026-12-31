# A Little Universe for Valey ✨

An interactive 3D New Year's Eve celebration website handcrafted for **Valerie (Valey)** using React, TypeScript, Tailwind CSS, Three.js / React Three Fiber, Drei, and Framer Motion.

## What's Inside

Six continuous, gentle scenes set in a miniature floating clay-styled universe:

1. **The Arrival** — A dreamy midnight-navy sky with twinkling stars, drifting clouds, crescent moon, fireflies, and a star-scatter transition.
2. **The Little World** — A floating miniature island with a glowing cottage, chimney smoke, fairy-light tree, winding stepping stones, balloons, pastel garden, and interactive blinking clay creatures.
3. **A Little Message** — A floating 3D cream envelope with a powder-pink wax seal and golden star. Tap to break the seal, fold the flap open, and read the handwritten New Year letter.
4. **Make a Wish** — A glowing New Year's Eve paper wishing lantern surrounded by four pastel candles on a ceramic pedestal. Make a wish to puff out the candles, send stardust rising, lift the lantern skyward, and light up the stars.
5. **The New Year Transition** — A floating celestial porcelain clock that smoothly sweeps to midnight at any hour she visits, triggering a lavender-pink-gold sky shift, delicate fireworks, confetti, and a glowing `"HAPPY NEW YEAR"` display.
6. **The Final Surprise** — A gift box with ribbon and star ornament that pops open to release glowing butterflies, drifting keepsake polaroid photos of Valey, and a closing note with replay.

Includes a graceful 2D animated fallback if WebGL is unavailable or context is lost, plus full mobile portrait optimisation and reduced-motion support.

---

## Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Production Build

```bash
npm run build
npm run preview
```

The optimised bundle is generated in `dist/`.

## Deployment

Since this is a static Vite SPA, you can deploy `dist/` to any static host:

- **Vercel**: Connect the repo or run `npx vercel --prod`. Framework preset: **Vite**, Build command: `npm run build`, Output directory: `dist`.
- **Netlify**: Connect the repo or drag-and-drop the `dist/` folder in Netlify. Build command: `npm run build`, Publish directory: `dist`.
- **Cloudflare Pages / GitHub Pages**: Build with `npm run build` and publish `dist/`.

---

## Personalising the Experience

### Edit messages, name & signature

Open [`src/config/content.ts`](src/config/content.ts) to update:
- `recipientName` / `recipientFullName`
- `signature` (replace `— [Your Name]` with your name)
- The Scene 03 New Year letter (`message.paragraphs`, `message.closing`)
- The Scene 06 final note (`gift.paragraphs`, `gift.epilogue`)
- Scene prompts, buttons, and keepsake photo captions

### Swap keepsake photos

Replace the files inside `public/images/`:
- `public/images/valey-1.png`
- `public/images/valey-2.png`
- `public/images/valey-3.png`

(Or point `EXPERIENCE_CONTENT.keepsakes` in `src/config/content.ts` to different filenames.)

### Replace the soundtrack

By default, the app uses a gentle built-in Web Audio **music-box & soft wind** synthesizer (`src/audio/AudioController.ts`) with sound effects — zero autoplay, strictly toggled by the user.

To use your own custom music track:
1. Place an MP3 file at `public/audio/soundtrack.mp3`.
2. Turn sound on in the site — it will automatically detect and loop your custom soundtrack while keeping the subtle interaction chimes!
3. You can also adjust the path via `customAudioUrl` in `src/config/content.ts`.

---

## Project Structure

```text
src/
├── audio/
│   └── AudioController.ts     # Web Audio music-box synth + optional MP3 loader + SFX
├── components/
│   ├── three/
│   │   ├── BirthdayCake.tsx
│   │   ├── BirthdayIsland.tsx
│   │   ├── FloatingEnvelope.tsx
│   │   ├── GiftReveal.tsx
│   │   ├── NewYearScene.tsx
│   │   ├── ParticleSystem.tsx
│   │   ├── ResponsiveCamera.tsx
│   │   ├── SceneManager.tsx
│   │   ├── SkyAndAtmosphere.tsx
│   │   └── utils/glowTexture.ts
│   └── ui/
│       ├── CursorSparkle.tsx
│       ├── UIOverlay.tsx
│       └── WebGLFallback.tsx
├── config/
│   └── content.ts             # All personalised text & asset paths
├── hooks/
│   └── useDeviceProfile.ts    # Mobile, touch, portrait, reduced-motion, WebGL checks
├── types/
│   └── scene.ts
├── App.tsx
├── index.css
└── main.tsx
```
