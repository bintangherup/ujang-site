# Ujang — landing page

Scroll-driven 3D landing experience for **Ujang** (Unified Journal and Archiving
Node for Governance). Built with Three.js + GSAP-style easing + Lenis smooth
scroll, Vite for the build.

The particle field is the whole show: it assembles into the **Ujang mark**, spreads
into a helix, becomes a **relations graph** (nodes → connections → growth), then
reforms into the mark. Scroll snaps to each scene.

## Design iterations

All four run off one shared, theme-driven engine (`src/engine.js`); each is a thin
config + scenes file. Switch between them with the pill in the bottom-right corner.

| Page | Iteration |
|------|-----------|
| `/` (`index.html`) | 01 · dark — core mesh + particle cloud, luminous |
| `/v2.html` | 02 · light — 01 inverted to white |
| `/v3.html` | 03 · unified — particles form the mark; black & white |
| `/v4.html` | 04 · unified light — 03 inverted to white |
| `/mark.html` | mark lab — SVG mark exploration (not part of the site) |

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # -> dist/
npm run preview  # serve the production build
```

## The mark asset

`public/ujang-mark.png` is the chalk sketch with its background keyed out.
Regenerate from a new sketch with the Python tools:

```bash
python tools/extract_mark.py          # sketch -> transparent PNG
python tools/generate_mark_points.py  # PNG -> src/mark-points.js (particle cloud)
```

## Deploy (Vercel)

Framework preset **Vite** — build `vite build`, output `dist/`. Multi-page input is
declared in `vite.config.js`, so every iteration is emitted.
