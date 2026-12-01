# Portfolio: how to run, edit, deploy

## Run it
Your UniServer already serves this folder:

    http://localhost/devserie.com/portfolio/

(Start Apache in UniController first.) No build step, no dependencies.

## Edit it
Almost everything you'll change lives in ONE file: `js/data.js`

| To change...            | Edit in data.js                         |
|-------------------------|-----------------------------------------|
| Name / monogram         | `person.name`, `person.initials`        |
| Email                   | `person.email`, then `emailIsPlaceholder: false` |
| Education / location    | `facts`                                 |
| LinkedIn / GitHub       | `socials` (leave `''` until it's real)  |
| Projects                | `projects` (status, role, links, image) |
| Skills & their status   | `skills` (`build` / `learn` / `explore`)|

Rules the page follows so it never lies:
- Empty links render as "Not added yet", never as fake working links.
- Project status is yours to set: Concept / In Development / Completed.
- No screenshot = a labelled wireframe placeholder. Add `image: 'assets/img/x.jpg'`.

Other files:
- `index.html`: structure and the long-form copy (About, Process).
- `css/style.css`: tokens at the top (colors, fonts, spacing), then sections.
- `js/main.js`: behaviour. Rarely needs editing.
- `assets/img/hero.webp|jpg`: your photo. Replace both files to change it.
- `assets/resume.pdf`: **add your resume here** and the Download button works.

## Make the contact form really send
The form validates, but without a service it cannot deliver anything, and it says so.
Easiest option: create a free form at https://formspree.io, copy its endpoint URL
and paste it into `formEndpoint` in `data.js`.

## Deploy
It's static files, so any static host works (GitHub Pages, Netlify, Cloudflare Pages).
Upload the contents of this `portfolio` folder so that `index.html` is at the site root.

## Fonts
Loaded from Google Fonts (Instrument Serif, Geist, Geist Mono) with sensible fallbacks.
For best privacy/performance later, download and self-host them.

## Preview what visitors will see
While running locally the page shows developer hints (e.g. "Add link in data.js").
Add `?live` to the URL (`http://localhost/devserie.com/portfolio/?live`) to preview the
visitor version, where unfilled links are hidden and placeholders read "coming soon".
On a real domain the visitor version is always shown.
