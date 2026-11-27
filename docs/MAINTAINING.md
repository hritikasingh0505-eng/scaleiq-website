# Maintaining the ScaleIQ website

## The rule

Every change goes **branch → pull request → preview → approval → merge**. Merging into `main` publishes the live site, so only merge what the site owner has approved on the preview link.

## Working with Claude

Ask for the change in plain language ("make the Impact headline shorter", "add a section after Case Studies"). Claude will:

1. open this repository and create a branch, e.g. `change/impact-headline`;
2. edit only the files involved (see the map below) and leave everything else alone;
3. run `npm run build` (check + build) and look at the result at desktop, tablet and phone sizes;
4. show you what changed, push the branch and open a pull request — Vercel posts a **preview link** on it;
5. after you approve, merge the pull request — Vercel then updates the live site.

Nothing is merged or pushed to `main` without your approval.

## Where things live

| To change… | Edit |
| --- | --- |
| Text on inner pages, menus, products, case studies, blogs | `src/scripts/data/content.js` |
| A homepage section's text or layout | `src/scripts/sections/<section>.js` |
| A homepage section's look | `src/styles/redesign.css` (latest designs) or `src/styles/sections.css` |
| Colours, fonts, global spacing | `src/styles/base.css` (tokens), `src/styles/typography.css` (type scale) |
| Homepage section order | `home()` in `src/scripts/app.js` |
| Navigation menu and footer | the `MENU` list and `buildChrome()` in `src/scripts/app.js` |
| 3D scenes (hero model, About structure, How-we-work) | `src/scripts/engines/webgl-scenes.js` |
| Photos and illustrations | `src/img/` — keep file names, or update the reference |
| Build, caching and security headers | `vercel.json` |

## Making a change yourself

```bash
git checkout main && git pull
git checkout -b change/short-description
npm run dev                      # http://localhost:5173 — reloads as you save
# …edit files…
npm run build                    # must end with ✓ — fixes anything it reports
npm run preview                  # http://localhost:4173 — the production build
git add -A && git commit -m "Shorten the Impact headline"
git push -u origin change/short-description
```

Then open a pull request on GitHub. Vercel comments with the preview link; CI shows ✓ or ✗.

## Adding a homepage section

1. Create `src/scripts/sections/my-section.js` with a `const sxMySection = () => \`<section …>\`` (markup) and, if it moves, a `function sxMySectionInit()` that returns a clean-up function.
2. Add `<script src="scripts/sections/my-section.js"></script>` to `src/index.html` before `scripts/home.js`.
3. Place `${sxMySection()}` in `home()` in `src/scripts/app.js`, and call the init function from `initSxHome()` in `src/scripts/home.js`.
4. Style it in `src/styles/redesign.css`. Respect `prefers-reduced-motion`.

## Quality bar (what `npm run check` enforces, plus what to look at)

* Enforced: every script parses; every referenced file and image exists; every in-site link (`#/…`) points to a real page; every product has its picture.
* Look at: 1440px, 820px and 390px widths; no sideways scrolling; reduced motion still shows final states; no console errors.

## Brand rules

Navy `#0A1726` / `#0F2236` / `#16304B`, gold `#D8B25A`, slate `#46586E`, white. Playfair Display for headings, Inter for everything else, Orbitron only for the SCALEIQ wordmark.
Never invent claims or numbers. Approved figures: 715+, 250+, 378+, 171+.
