# The Living Backend

[Perumal Raj’s portfolio](https://aperumalraj.github.io/Protfolio/) runs as a static site from the root of `main` on GitHub Pages. Run `python3 -m http.server 3123` here to serve the same files locally. JavaScript modules require an HTTP server. No build step or API key is needed.

## Interaction design

Keep spatial navigation central to future portfolio concepts. Moving between sections should move the camera through a shared 3D space and reveal something about the work. Keep the writing legible, the motion optional, and the content accessible by ordinary links and scrolling.

In this concept, the same machine separates into five project layers and opens into a distributed transaction model. The request trace and transaction examples use simulated data.

- `app.js` connects navigation, scroll position, dialogs, the mobile menu and the lab.
- `scene.js` controls the Three.js camera, picking, lighting effects and layer placement.
- `hardware.js` builds the geometry, circuit texture and material shaders.
- `style.css` includes a CSS 3D fallback for devices without WebGL 2. The motion control respects the system’s reduced-motion preference.

## Before publishing

Check desktop and phone layouts. Test scrolling, navigation links, browser Back and a direct link to `#lab`. Rotate the model, send a request and open a project. In the lab, create a policy with and without the simulated failure. Confirm the résumé downloads. Repeat with reduced motion and without WebGL.

Three.js r180, Lucide icons, Manrope and IBM Plex Mono are served locally. Their licenses are under `assets/`.
