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
- `src/lib/store.js` → mutable `scene` object (`lights`, `door`, `corridor`, `build`, `quality`, `rgbMode`) + `ui.select` (opens a product sheet from 3D). GSAP tweens it; `useFrame` reads it. No React re-renders for animated values.
- `src/three/lit.js` → registry: `ref={lit(base, {accent, warm, floor, fade})}` on lights/emissive materials; one `updateLit()` per frame applies reveal level + mode (premium / noche / gaming).
- `src/three/Experience.jsx` → Canvas, OrbitControls, hotspots, effects; exports `rig` (camera+controls) and `flyTo(viewKey)` used by DOM-side GSAP.
- `src/App.jsx` → phases `intro → entering → explore`; the entry GSAP timeline (walk + head-bob → door opens + sound → step in → lights flicker on → title). Page scroll locked until `explore`. Canvas `frameloop` pauses when the room section is off-screen.
- `src/data/room.js` → **all room dimensions, furniture positions and camera views**.
- v2 3D code: `three/materials.js` (procedural PBR canvas textures + material presets `M.*`), `three/geo.js` (pillow / drape / curtain / lathe generators), `three/parts.jsx` (RBox, Glow, Wash, Reveal, Pick, HideAbove), `three/furniture/{Bed,Desk,Interior}.jsx`, `three/Entrance.jsx` (corridor + door).
- `src/data/catalog.js` → every product: `status` owned / chosen / recommended / existing, `view` (camera pos+target in the room). `ProductSheet.jsx` opens from a card, a hotspot or a tap on the 3D object (`Pick`).

## Room — assumptions (no video available in the repo)
- No room video was found in the repo, so the layout is a stylised representation, not a reproduction.
- Room 3.5 × 3.8 m, 2.6 m high. Door: front wall, right side.
- **Placard (fixed)**: right wall, back half (`LAYOUT.placard`). If the real one is elsewhere, edit only `LAYOUT.placard` (and the `placard` view) in `src/data/room.js`.
- Navy main wall = back wall with black slat panel, L-shaped corner desk in the back-left corner.
- Bed relocated to the left wall, headboard against the front wall.
- Window position assumed: right wall, front half (`LAYOUT.window`). Bed 1.26 m wide (`LAYOUT.bed`).
- Lighting modes (v2): Premium (warm + blue accent) / Noche / Gaming (slow colour cycle).

## Products
- Store pages (tupi.com.py, ssventas.com.py, nissei.com, ebay.com) could not be fetched from the build environment (network blocked).
- Names for Tupi and SS Ventas come literally from their URL slugs. Nissei ×2 and eBay: unidentified → shown as "Producto elegido" with a placeholder image, never invented.
- To add a photo, brand, name or verified price: put the image in `public/products/` and set `image` / `brand` / `name` / `price` in `src/data/catalog.js` (the sheet only shows fields that are set).
- No prices are shown (none could be verified). Recommended items describe *what to look for*, with no invented brand, model or link.
- **Owned (status `owned`, never recommended for purchase):** keyboard, mouse, headphone stand, PlayStation stand — modelled on the desk.
- Photos missing → `public/renders/<id>.webp` (a render of the item in the 3D room, made by `capture-gallery.cjs`), else a line illustration.

## Stages
- [x] Stage 1 — Entrance + 3D room (+ HUD zones, hotspots, light modes, sound).
- [x] Stage 2 — Wishlist (`src/components/Wishlist.jsx`, GSAP Flip filter, featured "Los que ya elegí" row) + inspiration gallery.
- [x] Stage 3 — Finale (ScrollTrigger reveal, `--lit` glow on NACHO), "Volver al inicio" replays the entrance, mobile pass (portrait FOV 72°, HUD overflow), deploy.
- [x] v2 Stage 4 — Premium redesign: upholstered channel headboard with backlight, draped duvet + varied pillows, floating nightstands; architectural corner desk, monitor arm + light bar, sculpted chair; cove ceiling, curtains, shelves, rug, plants; PBR materials; progressive furniture reveal.
- [x] v2 Stage 5 — Catalog with owned / chosen / recommended blocks, product sheet (bottom sheet on mobile), tap-to-open from 3D, mobile bottom nav, lite fallback (`?lite` or no WebGL).

## Notes for later work
- Gallery images = real renders of the 3D room: `npm run build && npx vite preview --port 4173` then `node scripts/capture-gallery.cjs` (needs playwright + sharp). Re-run after changing the room.
- `?entrar` in the URL skips the entrance and lands inside the room.
- Product cards without photo show line illustrations (`ProductArt.jsx`); paint items show colour swatches.
- Sections below the room mount only after entering (keeps first load light). Canvas pauses off-screen.
- Tested: Chromium desktop 1280×800 and iPhone 13 emulation, full flow, no console errors.
- **Rendering gotchas (v2):** `sheen` materials + `RectAreaLight` produce NaN → full-black frame after bloom. No RectAreaLights: use additive `Wash` planes + point lights. Geometry generators run `safeNormals`. AdaptiveDpr removed (resolution popping). Screen material has `specularIntensity 0` (no lamp glare).
- Quality tier: `scene.quality` = 'low' on touch / < 900 px → no N8AO, fewer lights, lower DPR. `?nofx` disables post-processing.
- Headless capture: the first screenshot after a camera jump can be black — scripts take a warm-up shot first.
