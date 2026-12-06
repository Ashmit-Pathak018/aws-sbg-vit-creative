# AGENTS.md

## Mission

This is the AWS Student Builder Group VIT Vellore creative website. Preserve its cinematic, interactive identity. The current experience is the minimum acceptable quality: **raise the ceiling without lowering the floor.** Prefer targeted, demonstrably better changes over wholesale redesigns. Do not add effects or dependencies merely for novelty.

## Getting started

- Stack: React 18, Vite 6, Three.js, React Three Fiber, GLSL and GSAP/ScrollTrigger.
- Use Node.js 22.12+ and `npm ci` for reproducible installs.
- Development: `npm run dev -- --port 4208`.
- Production check: `npm run build`.
- Preview: `npm run preview -- --port 4208`. Do not start a competing server if the port is already in use.
- Run commands from the repository root. Inspect `git status` before editing; preserve unrelated work.

## Architecture

| Location | Responsibility |
| --- | --- |
| `src/ParticleLoader.jsx`, `src/rd/` | Portrait particles, AWS reconstruction, emblem morph and intro handoff |
| `src/HeroExperience.jsx` | Shared pinned viewport, navigation, scroll progress and scene visibility |
| `src/SolidClubLogo.jsx`, `src/OrbitalTitle.jsx`, `src/KineticTitle.jsx`, `src/VerticalRail.jsx`, `src/HeroCorners.jsx` | Hero geometry, typography and supporting motion |
| `src/EventGenome.jsx`, `src/events/` | Event data, curved WebGL gallery, shader atmosphere, title and reversible detail experience |
| `src/AboutManifesto.jsx` | Scroll-scrubbed manifesto, media portal and identity |
| `src/BuilderPhilosophy.jsx` | Learn / Build / Connect interactive environments |
| `src/vendor/`, `public/notices/` | Third-party integrations and attribution |
| `tests/` | Playwright browser verification scripts |

The intro, hero, Events and About V5 are established. The later community section is preliminary. Do not assume experimental or legacy modules are safe to delete.

## Creative and engineering guardrails

- Keep the portrait-to-AWS-to-club-emblem intro and the actual 3D hero emblem. Preserve typography readability and deliberate depth interleaving.
- Keep the Events spiral invisible; avoid carousel chrome, counters, redundant controls and visible native scrollbars. Scrolling must remain functional.
- Event selection transforms the actual WebGL poster into an in-scene detail view. Do not replace it with a conventional popup. Gate interaction until the entrance is complete; preserve scroll position on closing and handle interruption.
- Preserve the Events-to-About handoff, reversible BUILD media mask, and distinct philosophy environments.
- The shared scroll container is `.loader-shell`, not the window. Keep stage dimensions, ScrollTrigger progress, navigation offsets, event seeking and About progress synchronized when changing scene lengths.
- Use refs for frame-rate animation values rather than unnecessary React state updates. Clean up GSAP timelines, observers, listeners, frame callbacks and owned WebGL resources. Avoid unnecessary per-frame allocations and hidden rendering.
- Support responsive layouts, keyboard navigation, focus, touch and reduced motion. Preserve fallbacks where WebGL is unavailable.
- Keep media local and optimized; pause offscreen and inactive-tab videos. Do not introduce unnecessary runtime network dependencies.

## Verification

Before substantial visual changes, capture a baseline. Build, run the actual site, and compare the rendered result. A successful build alone does not establish visual correctness.

- Run the relevant scripts in `tests/` from the root with the site running at port 4208. Playwright scripts use installed Microsoft Edge on the development machine.
- `node tests/verify-about-v5.mjs` exercises the intro, Events, About, rapid selection and reverse scrolling. Some checks expect local review media; older version-specific scripts may need updating to match current markup and stage lengths.
- Test desktop and mobile-sized viewports, reduced motion, rapid clicks, reverse scroll, interrupted transitions, resize, keyboard and Escape, hidden scrollbars and browser/shader errors.
- Report actual test outcomes, limitations and measured performance. Do not claim visual review or real-device benchmarking unless performed.
- Keep generated screenshots, recordings and builds out of Git. The existing large-bundle warning is a known optimization opportunity, not justification for degrading visuals.

## Assets, licensing and privacy

- The normal build uses concept posters and is self-contained. The optional `club-review` build uses local club media not tracked in Git. Do not redistribute those photographs or videos until publication rights are confirmed.
- Preserve all notices in `public/notices/`, including CC BY-SA 4.0 attribution for the Andy Jassy portrait derivatives and the notices for adapted particle, gallery and typography code.
- Verify licenses before incorporating external source. Distinguish adapted code from inspiration. Do not copy unlicensed assets, invent official event details or imply endorsement.
- Never commit credentials, session data, `.env` files, `node_modules/`, `dist/`, `dist-review/`, `_research/`, `_demo/` or `screenshots/`.

## Git workflow

Follow [CONTRIBUTING.md](CONTRIBUTING.md): use a dedicated branch, test, open a PR, and obtain maintainer approval before merging into main. Never push directly to main. Keep changes focused, review diffs, and document meaningful behavior changes. Do not overwrite unrelated user work or force-push. Commit or push only when requested or explicitly authorized. Keep the repository private unless its owner requests otherwise. Record blockers and incomplete checks in the final report.
