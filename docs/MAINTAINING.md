# Changing the website

## The steps

```bash
git checkout main && git pull
git checkout -b change/short-description
npm run dev                      # http://localhost:5173, reloads as you save
# …make the change…
npm run build                    # must end with ✓
git add -A && git commit -m "Shorten the Impact headline"
git push -u origin change/short-description
```

Then open a pull request on GitHub. After it is approved and merged into `main`, **delete the branch**.
`main` is the only branch that stays.

## Where the words are

What you read in these files is exactly what the site shows.

| Page | File | Look for |
| --- | --- | --- |
| Company name, emails, phone, address, key figures | `data/site.js` | |
| Homepage | `sections/<section>.js` | the text sits inside each section file |
| About | `data/pages.js` | `aboutStory` |
| Leadership, Founder's Note | `data/content.js` | `leadership`, `founder` |
| Leadership photos and LinkedIn links | `data/pages.js` | `leadership` |
| Join Us | `data/content.js` | `join` |
| Our Companies | `data/content.js` | `companies` |
| Impact & Growth | `pages/portfolio/growth-page.js` | the text sits inside the file |
| Whom We Serve and its six industry pages | `data/content.js` | `serve_index`, `serve` |
| Our Services and its six service pages | `data/content.js` | `services_index`, `services` |
| Cards on both overview pages | `data/pages.js` | `serve`, `services`, `serve_why` |
| Product pages | `data/content.js` | `products` |
| Case studies, and the blog list | `data/cases.js` | |
| Blog articles | `data/content.js` | `blogs` |
| Contact Us, For Founders, For Investors, For Partners | `data/contact.js` | |
| Terms, Privacy | `data/legal.js` | |
| Page titles and descriptions for Google | `data/seo.js` | |
| Menu and footer | `app.js` | `MENU`, `buildChrome()` |

All paths start with `src/scripts/`. A few short headings and button labels are written in `app.js`, in the function that builds the page.
If you can't find a line, search the whole `src/scripts` folder for it.

**Changing a heading?** Its gold words are listed in `data/highlights.js`. Change the heading there too, or the gold disappears.

**To show a fact from `site.js` inside a text line**, use backticks: `` `Write to ${SITE.email.general}` ``.

## Where the look is

Styles load in this order, and later files win over earlier ones:

| File | What it holds |
| --- | --- |
| `base.css` | colours, layout, menu, footer |
| `motion.css` | shared animation styles |
| `site-redesign.css` | site-wide buttons, cards and headings |
| `sections.css` | homepage sections, first layer |
| `refinements.css` | buttons and headings, small corrections |
| `typography.css` | text sizes and alignment |
| `redesign.css` | the current design of most sections and pages; look here first |
| `contact.css` | the Contact pages |
| `polish.css` | site-wide finishing: cookie bar, hover and focus states |
| `hero.css` | the homepage hero only |
| `growth-page.css` | Impact & Growth only |

When you remove something from a page, remove its styles too, and compare the page before and after.

## Adding a homepage section

1. Create `src/scripts/sections/my-section.js` with `const sxMySection = () => \`<section …>\`` and, if it moves, `function sxMySectionInit()` that returns a clean-up function.
2. Load it in `src/index.html`, before `scripts/home.js`.
3. Place `${sxMySection()}` in `home()` in `app.js`, and call the init function in `home.js`.
4. Style it in `redesign.css`. Respect `prefers-reduced-motion`.

## Adding a page

1. Add its text to a file in `data/`.
2. In `app.js`, write a function that returns `{ title, html }`, and add its address to `resolve()`.
3. Add it to `MENU` if it belongs in the menu, and to `data/seo.js` for Google. The build then writes its file and adds it to the sitemap.

A new case study or blog needs a description in `data/seo.js` too, and a `.jpg` picture for link previews. The build stops if one is missing.

**Links:** write `/services/ai-enablement/`, with `/` at the start and at the end. Pictures start with `/img/`.

## Before you ask for approval

* `npm run build` ends with ✓. It stops on broken code, missing images, dead links and scripts nobody loads.
* Look at the page at 1440, 820 and 390 pixels wide. Nothing scrolls sideways.
* The browser console shows no errors.
* Old code goes out with the change. Git keeps every earlier version, so there is no need to keep "just in case" copies.

## Brand rules

Navy `#0A1726`, `#0F2236`, `#16304B`. Gold `#D8B25A`. Grey text `#4A5B72`. White.
Inter for all text, Orbitron only for the SCALEIQ logo.
Never invent claims or numbers. The wording rules are in [content/messaging-guide.md](content/messaging-guide.md).
