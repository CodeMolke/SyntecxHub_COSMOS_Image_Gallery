# COSMOS — Responsive Image Gallery

A responsive space image gallery by Shubham Molke for SyntecxHub Internship — Task 01 | Project 03. Built with semantic HTML, CSS, JavaScript modules, Three.js, custom GLSL, GSAP ScrollTrigger and Vite.

## Gallery features

- Light/dark theme toggle with a circular reveal transition, remembered preference, reduced-motion handling and a fade fallback for browsers without View Transitions.

- Interactive Art Spotlight with four selectable artwork previews and direct viewer access.
- Grid and editorial Immersive layouts, with large featured cards on desktop.
- Surprise discovery within the current search/category results, plus saved-collection feedback.

Browse 18 cosmic artworks, filter by category, search, save favorites, and open images in a viewer with next/previous navigation and zoom. The home page's Browse image gallery button opens the gallery directly. Space animations and the solar system add to the gallery experience.

## Run locally

Requires Node.js 20.19+ or 22.12+ (validated with Node 24).

```sh
npm ci
npm run dev
```

Open the URL printed by Vite (normally http://127.0.0.1:5173). Opening index.html directly or using a plain file server against the source folder is no longer supported because dependencies are bundled by Vite.

```sh
npm run build
npm run preview -- --port 8000
```

The production preview is available at http://127.0.0.1:8000. The deployable static output is `dist/`.

## Experience

- Ten-second, five-phase opening: void, hyperspace trails, shader black hole, wormhole, planetary arrival. Skip, Escape, replay, session remembrance and reduced-motion handling.
- One shared WebGL renderer: procedural Saturn and rings, moons, instanced asteroids, shader stars and nebula, spiral galaxy, shooting star, black hole and rotating Earth-like footer globe.
- Normal scrolling with ScrollTrigger scene changes and camera interpolation. Mouse parallax and a desktop orbital cursor with a short particle trail.
- Responsive 18-image grid; all six supplied artworks lead the archive. Seven thematic categories, live search, hover captions, CSS zoom and tilt, desktop shader ripple and chromatic displacement, and local saved favorites.
- Native modal viewer with title, category, description, previous/next, arrow keys, Escape, touch swipe, 1–4× zoom, drag-to-pan, fullscreen where supported and focus restoration. Progressive shared-element entrance on browsers supporting View Transitions.
- Sun and all eight planets: animated orbits and rotation, keyboard-accessible selection buttons, 3D object selection, camera focus, details, speed control and pause. Select the Sun to return to the system overview.
- Optional original synthesized ambient drone with explicit enable/mute and volume controls. Muted by default; no audio file or third-party recording is used.
- Locally bundled Inter, Space Grotesk and Orbitron fonts. No external font requests, API keys or runtime CDN dependencies.

## Assets and provenance

`assets/` preserves the original six PNGs and 12 procedural SVGs. `public/assets/` holds the deployable SVGs and six optimized WebPs. The PNG artworks total approximately 15.5 MB; their WebP equivalents total approximately 1.74 MB. All supplied images were retained without cropping the source files.

All archive images are **artistic illustrations, not NASA images or telescope photographs**. The Space Missions filter groups the astronaut artwork thematically; it does not assert that it documents an actual mission. Planetary diameters and periods are rounded reference values. Simulated sizes, distances, orbit speeds, surface appearance and black-hole lensing are illustrative.

## Performance and accessibility

The graphics module is dynamically imported after the functional archive initializes. Mobile uses fewer stars, galaxy particles and asteroids; pixel ratio is capped and reduced further after sustained slow frames. Hidden tabs suspend the rendering loop and ambience. Reduced motion skips the intro, stops continuous scene animation, and disables tilt, cursor trails and magnetic effects. The motion button also provides a manual pause.

The gallery, search, saved collection, viewer and planet details remain usable after WebGL initialization fails. A static artwork background provides the fallback. Native dialog behavior, visible focus rings, a skip link, mobile navigation, image descriptions and live result announcements are included. Keyboard and screen-reader-friendly buttons accompany the 3D planet selection.

Heavy shader effects are restricted to desktop hover. The same WebGL renderer renders the hover pass; a small 2D presentation canvas copies its result into the card. Only the hovered card receives this effect. Resources are disposed on page exit, and graphics context loss is handled.

## Verification

```sh
npm run build
npm test
node tests/spotlight.mjs
node tests/theme.mjs
npm run format
```

The integration script uses installed Google Chrome through Playwright. Start the development server first. To test a production preview in PowerShell:

```powershell
$env:COSMOS_TEST_URL = 'http://127.0.0.1:8000'
npm test
```

Checks cover artwork responses, section targets, search, category and thematic filters, favorites persistence, viewer navigation and focus, zoom, empty states, planet controls, intro completion/session behavior, mobile menu/layout, reduced motion and forced WebGL failure. Visual snapshots are written to `artifacts/qa/`.

## Vercel

Import this repository into Vercel and select **Vite**. Use `npm run build` as the build command and `dist` as the output directory. No server functions, secrets, environment variables or route rewrites are required. No deployment has been published from this workspace.

## Deliberate limits and unverified behavior

The planetary surfaces and space effects are procedural art, not photorealistic scientific simulations. Atmospheric glow, black-hole light bending and bright-pass glow are lightweight approximations. There is no ray-traced lensing, volumetric simulation, depth-of-field pass or physical orbit model. Lenis is intentionally omitted to preserve native scrolling.

The opening logo uses typography rather than a GPU dust-dissolve simulation. The gallery uses restrained ripple/chromatic displacement, tilt and CSS glow rather than every proposed disintegration effect. Fullscreen and View Transitions depend on browser support and fall back gracefully. No 60 FPS guarantee is made; physical Android/iOS devices, Safari, Firefox, screen-reader software and actual Vercel hosting have not been validated here. Audio controls can be checked automatically; subjective sound quality requires listening.

Vite reports a size warning for the dynamically loaded Three.js/GSAP graphics chunk (about 177 KB gzip). It does not block the HTML archive or production build. Original image sources are retained outside the deployable public folder.
