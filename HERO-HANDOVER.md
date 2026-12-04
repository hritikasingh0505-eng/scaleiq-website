# Hero handover: put the approved hero visual on the homepage

**For Claude (Hritika's session).** Aastha approved the new homepage hero on 4 Dec 2026. It is built as a standalone test page: `src/hero-lab.html`. Your job is to move **only the hero visual** into the real homepage, without changing anything else on the site.

## What to do
1. Start from the latest `main` on a new branch named `hero_live`. Bring in `src/hero-lab.html` and this file from `origin/aastha_content`.
2. Open `http://localhost:5173/hero-lab.html` (`npm run dev`) and scroll it from top to bottom. That page is the approved design.
3. Replace the current homepage hero visual (`src/scripts/sections/hero.js` and its styles) with the hero-lab scene. Carry over:
   - the Three.js scene (energy city, three gold scans, colour states, gold group ending)
   - the scroll story and its timing (the hero is pinned while it plays)
   - the cursor microscope and its tags (domain → strength → assessment → shortlist)
   - the tagline animation: "building for tomorrow" starts at 35% opacity and reaches full opacity by the end of the hero scroll
   - the Ask ScaleIQ box position (bottom right, on the headline baseline) and its changing placeholder questions
4. Keep the site's own Ask ScaleIQ behaviour (what happens on submit). Only its position and placeholders come from the lab page.

## Do not change
- The header, menu, footer, any other homepage section, other pages, global styles, copy, or routing.
- The tagline text "Investing today, building for tomorrow".
- The lab page's top bar is a rough mock. Ignore it. The real site header stays.
- Colours: signature gold is `#D8B25A`. Navy `#0A1726`. Light backgrounds only.

## Also needed
- A mobile version (390 px wide): lighter scene and fewer companies. The microscope becomes tap-to-inspect or is hidden.
- A reduced-motion fallback: show the final frame as a still image.
- Check at 1440, 1024 and 390 widths that nothing overlaps the headline or the Ask box. Check the console for errors.
- When the hero works on the homepage, delete `src/hero-lab.html` and this file.

## Finish
Commit on `hero_live` and push. Open a pull request into `main` for Aastha to check. Don't merge it yourself.
