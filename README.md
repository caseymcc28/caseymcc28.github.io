# Casey McCollum — 2027 Personal Website

Lightweight static HTML / CSS / JS portfolio built with a strict two-color palette (**Dusty Grape `#8479B9`** and **Onyx `#141414`**), **Instrument Serif** + **Instrument Sans**, and synchronized canvas wave motion.

## Structure
- `index.html` — Home page (hero grid, synchronized diagonal waves, animated surfer + portfolio bar)
- `work.html` — Work page (desktop responsive accordion carousel with Arrow/WASD + clickable arrows, mobile single-card swipe carousel, and multi-format project detail modal)
- `about.html` — About page (50/50 wave + bio split)
- `contact.html` — Contact page (full-bleed wave backdrop + centered Formspree contact card)
- `css/styles.css` — Shared design system & responsive layouts
- `js/waves.js` — Synchronized HTML5 Canvas wave engine
- `js/projects-data.js` — Portfolio items (YouTube, Vimeo, PDF, and JPG/PNG images)
- `js/work.js` — Carousel, keyboard/swipe controls, and project modal controller
- `js/contact.js` — Formspree AJAX submission handler

## Customizing Your Content
1. **Projects (`js/projects-data.js`)**: Replace placeholder entries with your titles, thumbnails, body copy, and any mix of `youtube`, `vimeo`, `pdf`, or `image` media objects.
2. **About Bio (`about.html`)**: Replace the placeholder paragraphs inside `.about-body`.
3. **Live Contact Form (`contact.html`)**: Create a free form at [formspree.io](https://formspree.io/) and replace `YOUR_FORMSPREE_ID` in the `<form action="...">` URL.
4. **Previewing Locally**: Open `index.html` directly in your browser, or run `python3 -m http.server 8000` in this folder and visit `http://localhost:8000`.
