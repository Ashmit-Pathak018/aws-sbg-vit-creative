# Architecture

## Runtime overview

The app is a React 18 / Vite 6 frontend with Three.js, React Three Fiber, GSAP/ScrollTrigger and custom GLSL. There is no required backend. See package.json and package-lock.json for pinned versions.

```mermaid
flowchart TD
    A[src/main.jsx] --> B[ParticleLoader]
    B --> C[rd/Field + geometry + shaders]
    B --> D[Lazy HeroExperience]
    D --> E[Hero components]
    D --> F[EventGenome]
    F --> G[EventWorld]
    G --> H[HelixScene + EventTitle + atmosphere]
    D --> I[AboutManifesto]
    I --> J[BuilderPhilosophy]
    D --> K[Preliminary community section]
```

## Introduction

ParticleLoader coordinates gather, cloud/portrait ready, burst, A/W/S, arrow, club morph and landing phases. The field uses GPU shader interpolation and stable target samples. The portrait derivatives are attributed in public/notices/andy-jassy.txt. The landing is lazy-loaded and preloaded when the intro is ready. Reduced-motion and unavailable-WebGL paths must remain usable.

## Shared scroll stage

HeroExperience owns the sticky viewport and a GSAP ScrollTrigger whose scroller is .loader-shell, not window. The stage spans hero, Events and About. The scroll clock maps the initial gallery range into hero exit, event entrance and event index. The final 4.2 viewport-height segment drives About. The current gallery-distance calculation subtracts that span from the available stage travel. At the end of Events, the outro value drives poster convergence and the About reveal.

When editing scene lengths, update stage CSS, galleryDistance, seek, navigation offsets, layer visibility and verification calculations together. Keep scroll reversible. Avoid competing independent scroll controllers or overflow rules. Native scrollbars are hidden; scrolling is still required.

## Hero

SolidClubLogo renders the solid emblem, including separation and depth interactions. OrbitalTitle, KineticTitle, VerticalRail and HeroCorners handle typography and surrounding motion. HeroExperience decides when the hero layer should render. Preserve the visual layering and legibility.

## Events

EventGenome provides prototype event data. EventWorld owns pointer/keyboard interactions, selected index, focus and the reversible GSAP detail timeline. HelixScene owns the curved poster geometry, camera, shader uniforms, environmental color, dust and projected layout. EventTitle renders entrance typography. The atmosphere fragment is adapted from the attributed Codrops shader.

Selection is gated until the entrance completes and disabled during the gallery outro. It locks browsing, transforms the actual selected mesh, reveals HTML details, and reverses back to the saved scroll position. Escape and repeated interactions must be safe. The surrounding gallery is still the same 3D scene, not a detached popup.

## About

AboutManifesto exposes a progress callback to HeroExperience. A paused GSAP timeline controls the statement, BUILD portal, philosophy and identity. The portal uses an SVG text mask over a shared media surface. DOM writes are cached for stable progress. Video playback is limited to the portal interval and visible tabs.

BuilderPhilosophy owns three local selection states, tab keyboard interactions, visual transitions and animated diagrams. The normal build uses concept posters. The optional club-review mode maps local image/video assets that are not committed; see README. Reduced motion uses static layouts and avoids video playback.

## Performance and lifecycle

Use refs for per-frame state, reuse geometry/textures where appropriate and dispose owned resources. Kill timelines, observers and listeners on teardown. Avoid allocating inside hot loops. Do not keep unused canvases rendering. Preserve adaptive quality and accessibility fallbacks. The largest production chunk still exceeds Vite's default warning threshold.

## Verification

Run npm run build and relevant scripts under tests/ from the repository root. Use the actual browser to compare visual states, interrupted transitions and reversibility. Desktop/mobile-sized headless tests are not equivalent to physical-device tests. Older verification scripts are retained as historical evidence and may need updates.
