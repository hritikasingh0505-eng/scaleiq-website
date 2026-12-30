# ScaleIQ website

The official ScaleIQ website: a homepage and about 60 inner pages.
Live at **https://scaleiqglobal.ogesone.com**.

It is plain **HTML, CSS and JavaScript**. There is no framework and nothing to install apart from Node.js.

## Start here

You need **Node.js 18 or newer** (22 recommended, see `.nvmrc`) and Git.

```bash
git clone https://github.com/hritikasingh0505-eng/scaleiq-website.git
cd scaleiq-website
npm run dev          # opens on http://localhost:5173 and reloads when you save a file
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Shows the site from `src/` at http://localhost:5173, with live reload |
| `npm run check` | Finds broken code, missing images, unused scripts and links to pages that don't exist |
| `npm run build` | Runs the check, then writes the finished site to `dist/` |
| `npm run preview` | Shows the finished site from `dist/` at http://localhost:4173 |

## I want to change…

| What | Where |
| --- | --- |
| Company name, emails, phone, address, key figures | `src/scripts/data/site.js` (change once, updates everywhere) |
| Words on a page | `src/scripts/data/` (the full list is in [MAINTAINING.md](docs/MAINTAINING.md)) |
| Menu and footer | `MENU` and `buildChrome()` in `src/scripts/app.js` |
| A homepage section | `src/scripts/sections/` |
| An inner page's 3D scene or special section | `src/scripts/pages/` |
| Pictures | `src/img/` |

## Folders

```
src/                        the website; everything visitors get is in here
├─ index.html               the page shell; loads every style and script, in order
├─ styles/                  the look (loading order matters, see MAINTAINING.md)
├─ img/                     pictures
└─ scripts/
   ├─ data/                 ALL the words and facts
   │  ├─ site.js            company name, emails, phone, address, key figures
   │  ├─ content.js         industries, services, products, company pages, blog articles
   │  ├─ pages.js           About, and the cards on overview pages
   │  ├─ contact.js         the four Contact pages
   │  ├─ cases.js           case studies and the blog list
   │  ├─ legal.js           Terms of Use, Privacy Policy
   │  ├─ seo.js             page titles and descriptions for Google
   │  ├─ highlights.js      which words in a heading are gold
   │  └─ photos.js          case study photos
   ├─ sections/             homepage sections, one file each
   ├─ pages/                inner-page scenes and sections, grouped like the menu
   │  ├─ about/  people/  portfolio/  our-work/  resources/
   │  └─ shared/            used by more than one page
   ├─ engines/              the 3D and line-drawing engines
   ├─ home.js               starts the homepage sections
   ├─ app.js                page addresses, menu, footer, and the layout of inner pages
   ├─ fit.js  consent.js    text fitting; the cookie bar
tools/                      the dev server, checker and build
docs/                       MAINTAINING.md, DEPLOYMENT.md and the content guides
```

## How it works

1. `index.html` loads the text files, the section files, then `app.js`.
2. `app.js` reads the address (for example `/about/overview/`) and finds that page in `resolve()`.
3. The page function builds the page from the text in `data/`, and starts its animations.
4. `npm run build` writes a real file for every page (`dist/services/index.html`) with its text, title and description,
   so search engines and link previews can read it. It also writes `404.html`, `sitemap.xml` and `robots.txt`.

The scripts are plain files that share one global space, so **the order in `index.html` matters**.
Google Fonts, Three.js and GSAP are loaded from public servers. There are no keys or passwords in this project.

## Before you change anything

Work on a branch, never directly on `main`: `main` is the official version. The steps are in [docs/MAINTAINING.md](docs/MAINTAINING.md),
and how the site goes live is in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
