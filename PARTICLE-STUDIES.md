# Particle studies

Open the root URL for the new hero. The existing component playground remains at `/?lab=playground` and its scroll story at `/?lab=story`. Each variant has a direct link, for example `/?variant=burst`.

## Local use

Run `npm ci` and `npm run dev -- --port 4215` for development, or open **Start Lab.cmd** to serve the bundled dist on port 4197 with Node. All production graphics and art are local. Use the on-screen Release the cloud button, click the sculpture, or activate the button with the keyboard. Adjust opens the controls. Replay restores the scattered entrance. Selecting a variant restores its own preset.

## Hero implementation

- `src/rd/geometry.js` generates stable cloud and AWS attributes. The raster scan is adapted from fytseng under MIT. Full notices are in public/notices.
- `field.vert` implements volumetric contraction, staggered gather, a two-frequency curl field, local pointer displacement, a radial burst and scroll-driven double helix. The mature glyph is made entirely of particles.
- `Field.jsx` owns the camera, renderer, optional UnrealBloomPass, adaptive DPR and FPS measurement. No position buffers are updated per frame.
- `presets.js` contains all five initial conditions. Mobile starts at up to 12,000 particles. Users can still select the high count manually.
- `ParticleAtlas.jsx` coordinates entry, reveal, replay, study controls and the chapter landing. The session explorer groups real event titles by topic. It leads into the existing 3D story. The faculty names come from the supplied chapter research. The topic entrances are prototype navigation and do not assert an official department structure.
- `PrintTransition.jsx` uses a texture wipe and edge displacement when switching sessions. Reduced motion uses the selected print directly. The hero also respects the operating-system preference and the local control. WebGL failure offers a direct link to the original lab.

## Evidence

Open `/research.html` for pinned source files, license decisions and demo checks. `/notices/atlas-validation.json` records the browser-reported graphics device, short frame-cadence measurements, mobile viewport result and page errors. Measurements are from headless Edge on Aloo-PC. They are not sustained thermal tests or measurements on a physical phone. 

