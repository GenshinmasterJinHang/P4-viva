# NEXUS.PLAY

Premium cinematic game showcase — curated titles, comparison table, trailer slider, and player review form.

## Project structure

| File / folder   | Role                                      |
|-----------------|-------------------------------------------|
| `index.html`    | Page structure and sections               |
| `style.css`     | Layout, theme, and component styles       |
| `script.js`     | Carousels, table UX, video controls, Vue  |
| `games.json`    | Game metadata for comparison tooltips     |
| `asset/`        | Images, videos, icons, and fonts          |

## Run locally

Open `index.html` in a modern browser, or serve the folder with any static file server.

---

## AI USE DISCLOSURE

AI, with the help of **Cursor**, was used for following purposes:

- **Floating sliding window (comparison table game tooltip)** — AI assisted with the hover-activated floating detail panel on comparison table rows in the `#comparison` section, implemented in `initTableGameTooltip()` in `script.js` (`.game-tooltip` styles in `style.css`), including delayed show on row hover, cursor-follow positioning with viewport edge clamping, slide-in visibility transition, and hide on scroll or table collapse — so users can preview game cover, metadata, and blurb without leaving the table.

- **Fullscreen play button (trailer videos)** — AI assisted with the `FULL` fullscreen control on each trailer card in the `#trailers` section (`index.html`, `.video-fullscreen-button`), including native Fullscreen API handling, a pseudo-fullscreen fallback when the API is unavailable, pause/resume of slider auto-advance while fullscreen, and keyboard exit (`Escape`) in `script.js` with matching styles in `style.css`.
