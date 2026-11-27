# ScaleIQ website — Apple-style redesign (navy & gold)

The ScaleIQ marketing website: one page app with a homepage and about 20 inner pages (Whom We Serve, Services, Products, About, Resources, Contact).
It is plain **HTML, CSS and JavaScript** — no framework and no bundler — deployed on **Vercel** from this GitHub repository.

> This repository is the redesign (`ScaleIQ-Apple-Redesign`). The original ScaleIQ website is separate and is not touched by anything here.

---

## Quick start

Requirements: **Node.js 18 or newer** (22 recommended — see `.nvmrc`) and Git. Nothing else.

```bash
git clone https://github.com/<your-account>/ScaleIQ-Apple-Redesign.git
cd ScaleIQ-Apple-Redesign
npm install          # nothing to download — the project has no dependencies; this just sets up npm
npm run dev          # → http://localhost:5173  (reloads the browser when you save a file)
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Serves `src/` at **http://localhost:5173** with live reload |
| `npm run check` | Checks JavaScript syntax, missing images/files, and links to pages that don't exist |
| `npm run build` | Runs the check, then writes the production site to `dist/` (CSS/JS get cache-busting hashes) |
| `npm run preview` | Serves the production build at **http://localhost:4173** — exactly what Vercel serves |
| `npm test` | Same as `npm run build` (used by CI) |

---

## Project structure

```
src/                              ← the website (everything that is deployed)
├─ index.html                     page shell: fonts, styles, scripts, empty nav/main/footer
├─ styles/
│  ├─ base.css                    tokens (colours, type), layout, navigation, inner pages, footer
│  ├─ motion.css                  engineering-motion layer (shared animation styles)
│  ├─ site-redesign.css           site-wide navy & gold redesign layer
│  ├─ sections.css                homepage section styles (hero, about, how, cases…)
│  ├─ refinements.css             Apple-style refinements (buttons, nav, headings)
│  ├─ typography.css              type scale and alignment system (one 1280px frame)
│  └─ redesign.css                latest section designs (model, impact, numbers, leadership…)
├─ scripts/
│  ├─ data/content.js             ALL page text — edit copy here
│  ├─ engines/webgl-scenes.js     3D engine: hero site model, About structure, How-we-work scenes
│  ├─ engines/svg-scenes.js       line-drawing engine (fallbacks when 3D isn't available)
│  ├─ sections/                   one file per homepage section (markup + its behaviour)
│  │  ├─ hero.js  about.js  buy-build-model.js  how-we-work.js
│  │  └─ impact.js  numbers.js  case-studies.js
│  ├─ home.js                     starts the homepage sections and their scroll motion
│  ├─ background-scene.js         the Three.js background used on inner pages
│  └─ app.js                      router (#/pages), navigation, footer, inner pages, modals
└─ img/                           photos and illustrations (impact/ holds the Impact artwork)

tools/   serve.mjs (dev/preview server) · build.mjs (production build) · check.mjs (site checker)
docs/    MAINTAINING.md (how to change the site) · DEPLOYMENT.md (GitHub + Vercel)
.github/ workflows/ci.yml (check + build on every pull request) · pull_request_template.md
vercel.json  build settings, security and caching headers
```

Scripts load in a fixed order from `src/index.html` (classic scripts sharing one global scope), so a section file can use the engines loaded before it. Keep that order when adding files.

Outside resources (public, no keys): Google Fonts (Playfair Display, Inter, Orbitron for the wordmark) and cdnjs (Three.js r128, GSAP 3.12.5 + ScrollTrigger).

---

## How changes go live

```
edit on a branch → pull request → CI ✓ + Vercel preview link → owner approves → merge to main → Vercel deploys the live site
```

* Every pull request gets its own **preview URL** from Vercel. Nothing reaches the live site until it is merged into `main`.
* If a build fails, Vercel marks the deployment as failed, keeps the previous live version online, and emails the project owner; the GitHub check turns red.

Details: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) · Making changes: [docs/MAINTAINING.md](docs/MAINTAINING.md)

## Environment variables

None are needed. See `.env.example` for how to add one safely if a future feature requires it. Never commit secrets.
