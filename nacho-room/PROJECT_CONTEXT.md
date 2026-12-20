# NACHO — My Dream Gaming Room · Project context

Self-contained sub-project inside this repo (`nacho-room/`). Unrelated to the store app at the repo root; it has its own `package.json`.

## Run / build
- `npm install` · `npm run dev` · `npm run build` → static site in `dist/` (base `./`, works on any static host or sub-path).

## Stack (decided)
- Vite + React 19, three 0.187 via @react-three/fiber 9 + drei 10, @react-three/postprocessing (bloom + vignette).
- GSAP 3 + @gsap/react (`useGSAP`, `contextSafe`) + ScrollToPlugin. No Framer Motion.
- Fonts self-hosted via @fontsource: **Chakra Petch** (display, gaming/tech) + **Figtree** (body). 3D text uses `public/fonts/chakra-700.woff` (troika needs woff, not woff2).
- Sound: synthesised with Web Audio (`src/lib/audio.js`), no audio files. On by default, toggle in intro + top bar.

## Skills used
frontend-design (token system, restraint), threejs-* (r3f, lighting, performance), gsap-react / gsap-timeline, token-optimization (staging, this file). Installed into `~/.claude/skills`.

## Design tokens
ink `#060912` · graphite `#15181f` · navy wall `#13244f` · electric `#2f7bff` · cyan `#5cc8ff` · frost `#e6eeff` · muted `#93a0bd`.
One bold moment = the door entrance. Everything else stays quiet.

## Architecture
- `src/lib/store.js` → mutable `scene` object (`lights`, `door`, `corridor`, `rgbMode`). GSAP tweens it; `useFrame` reads it. No React re-renders for animated values.
- `src/three/lit.js` → registry: `ref={lit(base, {rgb, floor})}` on lights/emissive materials; one `updateLit()` per frame applies reveal level + RGB cycle.
- `src/three/Experience.jsx` → Canvas, OrbitControls, hotspots, effects; exports `rig` (camera+controls) and `flyTo(viewKey)` used by DOM-side GSAP.
- `src/App.jsx` → phases `intro → entering → explore`; the entry GSAP timeline (walk + head-bob → door opens + sound → step in → lights flicker on → title). Page scroll locked until `explore`. Canvas `frameloop` pauses when the room section is off-screen.
- `src/data/room.js` → **all room dimensions, furniture positions and camera views**.

## Room — assumptions (no video available in the repo)
- No room video was found in the repo, so the layout is a stylised representation, not a reproduction.
- Room 3.5 × 3.8 m, 2.6 m high. Door: front wall, right side.
- **Placard (fixed)**: right wall, back half (`LAYOUT.placard`). If the real one is elsewhere, edit only `LAYOUT.placard` (and the `placard` view) in `src/data/room.js`.
- Navy main wall = back wall with black slat panel, L-shaped corner desk in the back-left corner.
- Bed relocated to the left wall, headboard against the front wall.
- Lighting modes: RGB / Azul / Noche.

## Products
- Store pages (tupi.com.py, ssventas.com.py, nissei.com, ebay.com) could not be fetched from the build environment (network blocked).
- Names for Tupi and SS Ventas come literally from their URL slugs. Nissei ×2 and eBay: unidentified → shown as "Producto elegido" with a placeholder image, never invented.
- To add a photo or name: put the image in `public/products/` and set `image` / `name` in `src/data/products.js`.
- No prices are shown anywhere.

## Stages
- [x] Stage 1 — Entrance + 3D room (+ HUD zones, hotspots, light modes, sound).
- [x] Stage 2 — Wishlist (`src/components/Wishlist.jsx`, GSAP Flip filter, featured "Los que ya elegí" row) + inspiration gallery.
- [x] Stage 3 — Finale (ScrollTrigger reveal, `--lit` glow on NACHO), "Volver al inicio" replays the entrance, mobile pass (portrait FOV 72°, HUD overflow), deploy.

## Notes for later work
- Gallery images = real renders of the 3D room: `npm run build && npx vite preview --port 4173` then `node scripts/capture-gallery.cjs` (needs playwright + sharp). Re-run after changing the room.
- `?entrar` in the URL skips the entrance and lands inside the room.
- Product cards without photo show line illustrations (`ProductArt.jsx`); paint items show colour swatches.
- Sections below the room mount only after entering (keeps first load light). Canvas pauses off-screen.
- Tested: Chromium desktop 1280×800 and iPhone 13 emulation, full flow, no console errors.
