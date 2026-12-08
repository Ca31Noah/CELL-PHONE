# Feature: Neon interactive redesign

Objective: restyle the storefront and the admin panel with a dark neon palette and full interactive animations, keeping every existing behavior, route and copy intact.
Branch: `feat/inventario` (current) → work-unit commits. Delivery: ask-on-risk (forecast ≈ 1600+ authored changed lines → chain decision pending at publish time). Checks: `npm run build` + `npm run lint` (frontend; no frontend test runner exists in this repo).

## Specs

- **S1 — More interactive app with effects and animations.** Source: "hacer una app mas interactica con efectos y animaciones". Every page gets entrance animations, hover/focus micro-interactions and animated feedback, gated by `prefers-reduced-motion`.
- **S2 — Striking color palette.** Source: "utiliza un paleta de colores llamativos". Chosen direction: neon-on-dark with cyan/violet/magenta accents over an ink background.
- **S3 — Scope: storefront + admin panel.** Source: preflight answer "Tienda + panel admin". The login page is included as the admin entry point; the printed receipt keeps its white paper look for legibility.
- **S4 — Animation level: full interactive.** Source: preflight answer "Interactiva completa": micro-interactions, hover effects, staggered section entrances, counters and page transitions.
- **S5 — No behavior changes.** Routes, data queries, form logic and user-facing copy stay as they are; only presentation and motion change.

## Tasks

- **T1** Design system: ink/neon tokens, keyframes and component classes (`btn-neon`, `btn-outline`, `input-neon`, `card-neon`, `table-neon`, …) in `index.css`, plus dark body background, scrollbar and reduced-motion guard. Route: inline. Status: done.
- **T2** Shared pieces: page transitions in both layouts, animated counter, loader, status badges, 404 page. Route: inline. Status: done.
- **T3** Storefront: store layout/header, catalog hero and cards, checkout, order status. Route: inline. Status: done.
- **T4** Admin: shell/sidebar, login, dashboard, inventory trio, sales trio + receipt, orders pages. Route: inline. Status: done.
- **T5** Verification: `npm run build` + `npm run lint` clean. Route: inline. Status: done for build/lint; the visual smoke (open `/`, `/checkout`, `/pedido/:token`, `/login`, `/panel` and the admin pages in the browser) is left to the user because no browser runner exists in this environment.

## Log

- **L1** (user) "Ahora quiero hacer una app mas interactica con efectos y animaciones ademas utiliza un paleta de colores llamativos"
- **L2** (user) Scope: "Tienda + panel admin"; palette: "Neón sobre oscuro"; animation: "Interactiva completa".
- **L3** (decision) Design system lives in `index.css` (`@theme` tokens + `@layer components` classes) so every page reuses the same neon vocabulary; motion respects `prefers-reduced-motion`; the printed receipt keeps its white paper look.
