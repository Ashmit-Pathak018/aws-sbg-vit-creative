# AWS SBG · VIT Vellore

A cinematic, interactive website prototype for the AWS Student Builder Group at VIT Vellore. Built with React, Vite, Three.js, React Three Fiber, GLSL and GSAP.

## Run locally

Install Node.js 22.12+ and npm, then:

```bash
npm ci
npm run dev -- --port 4208
```

Open http://127.0.0.1:4208/.

Production build and local preview:

```bash
npm run build
npm run preview -- --port 4208
```

The Windows Start Lab.cmd shortcut serves the generated dist folder on port 4197 after a build.

## Current experience

- **Introduction:** Andy Jassy particle portrait, sequential AWS logo reconstruction and club emblem morph.
- **Hero:** Procedural rotating 3D emblem, depth-interleaved kinetic typography, magnetic interactions and morphing technical illustrations.
- **Events:** Scroll-driven curved WebGL gallery, atmospheric GLSL shaders, reversible camera-to-poster detail transitions.
- **About:** Kinetic manifesto, BUILD image-mask expansion, interactive Learn/Build/Connect environments and editorial identity scene.

Scrollbars are intentionally hidden while scrolling remains enabled. Keyboard controls and reduced-motion alternatives are provided. The later community section is preliminary.

## Project layout

| Path | Purpose |
| --- | --- |
| src/ParticleLoader.jsx, src/rd/ | Particle introduction and rendering |
| src/HeroExperience.jsx | Shared scroll choreography |
| src/events/ | WebGL gallery and event selection |
| src/AboutManifesto.jsx | About Us timeline and media portal |
| src/BuilderPhilosophy.jsx | Interactive philosophy environments |
| src/vendor/ | Attributed third-party integrations and assets |
| public/notices/ | Source and license notices |
| tests/verify-*.mjs | Browser verification scripts (some are historical or require local review media) |

## Media and content

The standard build is self-contained and uses concept event posters. Real club photos and reels used in local review builds are not included until permission to redistribute them is confirmed. Do not publish social-media footage or music without the appropriate rights. Event details and later sections still need official content.

The optional local `club-review` mode expects approved assets at `/club-review/`; see the media mapping in AboutManifesto.jsx. Normal production builds do not require these assets.

## Attribution

See [public/notices](public/notices/) for complete source credits and license notices, including the adapted CC BY-SA 4.0 Andy Jassy portrait, particle sampling, Studio Dialect geometry techniques, Codrops atmospheric shader, and kinetic typography references. Third-party licenses continue to apply. Club and AWS marks are not licensed by this repository.

## Verification

The current implementation was exercised in desktop and mobile-sized Edge viewports, including reduced motion, event selection, reverse scrolling and rapid philosophy switching. A production bundle-size warning remains; physical mobile and Safari testing are still recommended. No blanket open-source license is asserted for club-specific material.

Run verification scripts from the repository root (with the site running on port 4208), for example `node tests/verify-about-v5.mjs`. Older scripts document historical versions and may need updates. Screenshot output stays in the ignored screenshots/ folder.

## Developer handbook

- [Contributing](CONTRIBUTING.md) - branch, test, PR, review and merge.
- [Architecture](docs/ARCHITECTURE.md) - rendering and shared scroll system.
- [Design](docs/DESIGN.md) - creative and interaction principles.
- [Attributions](docs/ATTRIBUTIONS.md) - source credits and licensing.
- [Roadmap](docs/ROADMAP.md) - progress and future work.
- [Changelog](CHANGELOG.md) - development history.
- [Agent guidance](AGENTS.md) - coding agent instructions.
