# Casey McCollum — Personal Portfolio

Static HTML, CSS, and vanilla JavaScript portfolio site hosted on GitHub Pages at **caseymc.com**.

## Design System
Styled after 1982 Japanese City Pop silkscreen illustration, built with zero frameworks or build steps:
- **Palette**: Pacific Cobalt (`#0047AB`), Sun-Bleached Stucco (`#F9F8F4`), and Silkscreen Ink (`#0D1117`), accented with Turner's Turquoise (`#00A8E8`), Signal Vermilion (`#E82E21`), Sunburst Yellow (`#F9C80E`), and Palm Emerald (`#0B7A4B`).
- **Typography**: Futura / Avenir Next / Instrument Sans.
- **Visual Details**: Crisp `2.5px` silkscreen outlines, single blocky drop shadows, animated HTML5 Canvas diagonal waves with palm silhouettes and confetti, inline flat-elevation 2D building SVGs, click-to-spin yellow stars, and per-page overscroll colors.

## Structure
- `index.html` — Home page (hero grid, animated wave/palm/building scene, and animated surfer portfolio bar)
- `work.html` — Work page (desktop horizontal accordion carousel with Arrow / `A` `D` / click controls, mobile vertical accordion with swipe + up/down arrows, and project detail modal)
- `about.html` — About page (50/50 split with animated wave/building scene and bio)
- `contact.html` — Contact page (50/50 split with Formspree contact form and animated wave/building scene)
- `css/styles.css` — Shared design tokens, silkscreen styling, and responsive layouts
- `js/waves.js` — Canvas wave, palm, confetti, and surfer animation engine + star spin interactions
- `js/projects-data.js` — Portfolio project entries (Vimeo/YouTube embeds, thumbnails, and descriptions; also supports images and PDFs)
- `js/work.js` — Responsive accordion carousel, keyboard/swipe navigation, and project modal controller
- `js/contact.js` — Formspree AJAX submission handler
- `assets/thumbs/` — Custom thumbnails for Work page projects
- `assets/buildings/` — Source 2D building SVGs (inlined in HTML for crisp `2.5px` non-scaling strokes)
- `assets/favicon.svg` & `assets/apple-touch-icon.png` — Yellow star browser tab icon and iOS/Safari touch icon
- `CNAME` — Custom domain configuration (`caseymc.com`) for GitHub Pages

## Local Preview
Because the site uses clean, extensionless URLs (`/`, `/work`, `/about`, `/contact`) and embedded YouTube videos (which require `http://` rather than `file://`), preview locally with:

```bash
python3 preview.py
```

This starts a local server at `http://localhost:8000` with clean-URL routing and caching disabled (`preview.py` is listed in `.gitignore` so it stays local).

## Updating & Deploying
- **Add or edit projects**: Update `js/projects-data.js` and drop matching thumbnails into `assets/thumbs/`.
- **Edit copy**: Update `index.html` or `about.html` directly.
- **Contact form**: Configured via Formspree in `contact.html` and submitted asynchronously by `js/contact.js`.
- **Deploy**: Commit and push to `main` (e.g., via GitHub Desktop). GitHub Pages automatically publishes updates to `caseymc.com`.
