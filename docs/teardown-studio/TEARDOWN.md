# Teardown: Carter Ogunsola — Studio

**URL:** https://carterogunsola.com/studio   **Analyzed:** 2026-12-10 @ 1440 / 768 / 390
**Platform:** Astro (client router + view transitions) — `astro:page-load` / `astro:after-swap` hooks, `data-astro-cid-*` scoped CSS, `_astro/` bundles (CONFIRMED)
**Surfaces:** 1 DOM chrome layer (header, HUD, menus), **6 GPU surfaces** (all WebGL2), 0 video

## Stack (from runtime)

| Layer | What | Evidence |
|---|---|---|
| Framework | Astro, scoped CSS (`data-astro-cid-*`), ClientRouter view transitions + prefetch | REA route inventory, CSS attributes (CONFIRMED) |
| Animation | GSAP 3.15.0 bundled (no global), 4 live tweens, 0 ScrollTriggers; CSS keyframes `grain-jump`, `hud-pulse`, `bell-badge-in`, `spin-turn`, `veil-failsafe`, `labd-stage-rise/sink`, Astro `astroFade*`/`astroSlide*` | `motion.json › libraries, keyframes` (CONFIRMED) |
| Scroll | Lenis 1.3.23 (`html.lenis`) | `motion.json › libraries`, `surface-map.json › scroll` (CONFIRMED) |
| 3D / GPU | 6 × WebGL2 canvases: `paper-gl` (fixed, z −1, page paper), `shelf-gl` + `shelf-still` + `flight-gl` (fixed overlays, z 1, pointer-events none), `lstage__canvas` (the lanyard pass stage), `veil__paper` (intro veil) — three.js likely (the `mesh` module, 244 KB) | `surface-map.json` (CONFIRMED surfaces, INFERRED driver) |
| Input | wheel, scroll, resize, touchmove, pointermove, keydown | `motion.json › inputDrivers` (CONFIRMED) |
| Fonts | "Oracle" (sans, commercial) / "PP Neue Montreal Mono" (commercial) with Geist / Geist Mono fallbacks; a "Geist Pixel" face | `tokens-1440.json › fonts`, `:root` props (CONFIRMED) |
| Live data | presence counter over a Cloudflare Worker (blocked in this environment), Google Tag Manager, Cloudflare Insights | network log (OBSERVED) |

## Design system (measured)

**Palette (dark, default)**
| Role | Value | Uses |
|---|---|---|
| Text | `#f7f7f7` (`--mono-100`) | 128 |
| Muted text | `rgba(247,247,247,.56)` | 58 |
| Hairlines | `rgba(247,247,247,.08)` | 24 |
| Accent | `rgb(224,106,74)` (orange-red) | 19 |
| Mid grey | `#484848` (`--mono-500`) | 19 |
| Page bg | `#1e1e1e` (`--mono-900`) | — |
| Light-mode paper | `#fdfcfb` (`--surface-warm`) | — |

**Type** — sans 16/22.4 body, nav 16/17.6, labels 12/13.2, HUD mono 10px/600 with `--track-hud: -.04em`, notification labels 14/15.4, drawer links 44px. Display scale `--fs-display: clamp(3rem, … , 6rem)`, `--fs-mega: clamp(4rem, …, 10rem)`. Tracking: display −.042em, heading −.028em, body −.02em, print +.08em. (CONFIRMED)

**Spacing** — `--s-*` 2-px-step scale (0 → 160 = 10rem); layout steps `--sp-1..5` = .5 / 1 / 1.5 / 3 / 6rem; gutter/margin `clamp(1rem, …, 1.875rem)`. (CONFIRMED)
**Radii** 2 / 4 / 6 / 8 / 12 / 16 / 24 / pill / 50% · **Shadows** chrome `0 2px 6px -2px rgba(0,0,0,.2)`; sheets `0 24px 70px -20px rgba(0,0,0,.7)` · **Breakpoints** 30rem / 48rem / 80rem · **Max width** 1600px. (CONFIRMED)
**Easing tokens** — default `--ease: cubic-bezier(.16,1,.3,1)` (expo-out), `--ease-in-out: cubic-bezier(.76,0,.24,1)`, plus the full sine…circ/back family. (CONFIRMED)
**Z-layers** — drawer 40 … header 950, modal 1000, cursors 1100, toast 1150, veil 1200, header-veil 1300. (CONFIRMED)
**Sheet texture** — `--sheet-tex`: an 8 px dot lattice at 4 % + two `feTurbulence` grain layers (base frequency .05 and .75, alpha slope .028 / .034), used on panels and paper. (CONFIRMED)

## Effects

| # | Section | Effect | Mechanism | Tag | Complexity |
|---|---|---|---|---|---|
| 1 | Page | Paper background with grain | WebGL2 `paper-gl` canvas (fixed, z −1) + `--sheet-tex` SVG noise + `grain-jump` keyframes | CONFIRMED (surface, keyframes) / INFERRED (shader) | Med |
| 2 | Intro | Veil with rolling digits, logo pill bottom-left, lifts away | `veil__paper` WebGL2 canvas + digit columns + `veil-failsafe` keyframe | CONFIRMED (surface) / OBSERVED (motion) | Med |
| 3 | Stage | Lanyard pass drops in, swings, settles; draggable; tilts in 3D | `lstage__canvas` WebGL2 (three.js-style mesh + rope/pendulum sim), pointer-driven | CONFIRMED (surface, pointermove) / OBSERVED (physics) | High |
| 4 | Header | HUD strip: UT clock, FPS, ONLINE (number-flow), LCP, CARTER::HERE, PRESENCE::ON toggle, LISTENING, Booking | DOM chips, `hud-pulse` keyframe, live values from rAF / PerformanceObserver / a presence Worker | CONFIRMED (DOM) / INFERRED (sources) | Low |
| 5 | Header | Nav pill with sliding active background | DOM + `translate` transitions `.4s cubic-bezier(.16,1,.3,1)` | CONFIRMED | Low |
| 6 | Header | ⌘K command menu: search, Pages with paths, Tools, Theme (Light/Dark/System), key hints | DOM dialog, `cmd__panel` sheet texture, `keydown` | CONFIRMED | Med |
| 7 | Header | "What's new" bell: badge pops in, panel of update cards (chip, time-ago, title, summary, arrow link), "View all" | DOM, `bell-badge-in` keyframe, `.25s` bg transitions | CONFIRMED | Low |
| 8 | Header | Light / Dark segmented toggle with sliding background | `.themetoggle__bg` absolutely positioned, `--seg-bg/--seg-shadow` | CONFIRMED | Low |
| 9 | Links | Arrow "roll" on hover; link circle grows | `translate .5s cubic-bezier(.16,1,.3,1)` on 58 icons; width/opacity on `.linkcircle` | CONFIRMED | Low |
| 10 | Mobile | Drawer with 44 px links | `.drawer__sheet`, `.drawer__handle` | CONFIRMED (DOM) | Low |

## Reveals

### 3 — The lanyard pass
**What it looks like:** an ID pass on a black strap falls in from the top, swings and settles; you can grab and fling it.
**What it is:** a dedicated WebGL2 stage canvas rendering a thick, bevelled card with corner rivets and a metal clip ring, driven by pointer input and a pendulum/rope simulation; light mode re-renders the same scene on pale paper.
**Rebuild note:** the feel comes from two coupled swings (strap about the top, card about the clip) and a slight 3D tilt following velocity. A DOM card with CSS 3D transforms gets very close without WebGL.

### 1 — Paper + grain
**What it is:** an 8 px dot lattice and two noise layers baked into one `--sheet-tex` background, plus a grain layer jittered by `grain-jump` (stepped translate). The WebGL `paper-gl` canvas adds subtle lighting.
**Rebuild note:** the dot lattice is what reads as "graph paper"; keep its opacity ≈ 4 %.

### 6 / 7 / 8 — Chrome options
**What it is:** three small DOM popovers sharing one sheet style (`--popover` bg + `--sheet-tex`, 1px `--line` border, 16 px radius, `0 24px 70px -20px` shadow), each opened from the header.

## Assets

| Asset | Role | Tier | Notes |
|---|---|---|---|
| Oracle, PP Neue Montreal Mono | fonts | DO NOT COPY | commercial licences; use Inter / system mono |
| Logo "C" pill, "Studio pass" art, flag app icon | identity | DO NOT COPY | brand identity |
| `--sheet-tex` noise | texture | RECONSTRUCT | regenerate with an own `feTurbulence` SVG |
| Presence Worker, GTM, Cloudflare Insights | services | SKIP | tracking / private backend |

## Build plan (applied to me.sajinshivdas.online/website)

**Substrate:** the existing vanilla site (no framework); Website tab already has a DOM lanyard pass with pendulum physics.
**Apply:** paper texture + animated grain (1), richer pass frame (3, DOM, no WebGL), HUD LCP chip (4), ⌘K command menu (6), What's new bell (7), Light/Dark toggle on the tab pages (8), arrow-roll link hover (9). All text admin-editable.
**Known gaps:** GPU surfaces not replayed (analyze-only run; no shader capture). Presence/ONLINE needs a live backend: not built.
