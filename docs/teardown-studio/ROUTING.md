# Routing: carterogunsola.com/studio (analyze-only)

| Order | Region | Track | Selector / bounds | z | Driver |
|---|---|---|---|---|---|
| 0 | Paper background | shader-extract | `canvas.paper-gl` 1425×900, fixed | −1 | three.js? (WebGL2) |
| 1 | Overlays (shelf, still, flight) | shader-extract | `canvas.shelf-gl`, `.shelf-still`, `.flight-gl`, fixed, pointer-events none | 1 | three.js? (WebGL2) |
| 2 | Lanyard stage | shader-extract | `canvas.lstage__canvas` 1425×900 | auto | three.js? (WebGL2) + pointer |
| 3 | Intro veil | shader-extract (+ DOM digits) | `canvas.veil__paper` | 1200 | WebGL2 |
| 4 | Header: HUD, logo, nav pill, ⌘K, bell, theme toggle | dom-clone | `header.header` | 950 | DOM + CSS transitions |
| 5 | Popovers: command menu, What's new, drawer | dom-clone | `.cmd__panel`, `.notif__panel`, `.drawer__sheet` | 1000 | DOM |

Interaction model: Lenis smooth scroll (page has no scroll on /studio at 1440×900); pointer-driven stage; keyboard ⌘K.
DOM strategy: n/a (analyze-only). Scoped CSS (`data-astro-cid-*`) would qualify for the fidelity fast path, but the brand, fonts and art are not ours to reuse.
