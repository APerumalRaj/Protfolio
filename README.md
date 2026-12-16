# Perumal Raj’s portfolio

[Perumal Raj’s portfolio](https://aperumalraj.github.io/Protfolio/) runs as a static site from the root of `main` on GitHub Pages. Run `python3 -m http.server 3123` here to serve the same files locally. JavaScript modules require an HTTP server. No build step or API key is needed.

## Concept 5 · [Project Museum](https://aperumalraj.github.io/Protfolio/museum/)

Visit `/museum/` to walk through five project exhibits. Click a neighboring case, swipe, scroll, or use the left and right arrows to travel. Move the pointer to aim the flashlight. Select the current case or choose **Explore** for a short introduction. **Break seal** opens the technical story. Drag the object to rotate it, then press Escape to return. Press M to open the floor map.

- `museum/tour.js` contains the project descriptions, links and controls. Opened cases are saved only in local storage. The profile menu includes a reset button, motion controls and the résumé.
- `museum/museum.js` moves the camera and picks exhibits in 3D. The room, visitor and five objects are built in `rotunda.js`, `visitor.js` and `exhibits.js` using helpers in `pieces.js`.
- With reduced motion, the camera jumps directly between cases. Without WebGL 2, the site uses desktop and portrait renders from `museum/stills/` with the same project descriptions and links.
- The museum shares the main site’s Three.js, Manrope and Lucide assets. The Cormorant Garamond license is in `museum/title-LICENSE`.

## Concept 1 · [The Living Backend](https://aperumalraj.github.io/Protfolio/)

Keep spatial navigation central to future portfolio concepts. Moving between sections should move the camera through a shared 3D space and reveal something about the work. Keep the writing legible, the motion optional, and the content accessible by ordinary links and scrolling.

In this concept, the same machine separates into five project layers and opens into a distributed transaction model. The request trace and transaction examples use simulated data.

- `app.js` connects navigation, scroll position, dialogs, the mobile menu and the lab.
- `scene.js` controls the Three.js camera, picking, lighting effects and layer placement.
- `hardware.js` builds the geometry, circuit texture and material shaders.
- `style.css` includes a CSS 3D fallback for devices without WebGL 2. The motion control respects the system’s reduced-motion preference.

## Before publishing

Check both concepts on desktop and phone layouts. In the museum, select a case directly and through the map. Open every seal, verify each project link, reload to check progress, then reset it from the menu.

In The Living Backend, test scrolling, navigation links, browser Back and a direct link to `#lab`. Rotate the model, send a request and open a project. In the lab, create a policy with and without the simulated failure. Confirm the résumé downloads. Repeat with reduced motion and without WebGL.

Three.js r180, Lucide icons, Manrope and IBM Plex Mono are served locally. Their licenses are under `assets/`.
