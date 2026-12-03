# People & Culture: copy and rationale

Live copy: `src/scripts/data/copy.js` (People & Culture block, and `C.founder`). Layout: `leadership()`, `culture()`, `join()` in `src/scripts/app.js`.

**Source key:** **Deck** = approved deck wording · **Deck logic** = the deck's idea in website words · **Ours** = written for the site; a candidate for senior review.

**Spine for all three pages:** two kinds of people. ScaleIQ's senior team backs and connects; the specialists inside the companies do the work. ScaleIQ has no engineers of its own, so no line on these pages says it does.

**Site-wide rule applied here:** past employers (SLB, Cairn India, SAS) are not named outside the leaders' own bios. We describe the experience instead. Removed from the About leadership line, the investors FAQ and the founder's note.

---

## Leadership (investors, founders): "industry people run this"

Order: hero → founder card + four leaders (unchanged) → How we lead the group → Founder's note → closing band.

| Line | Source | Why |
|---|---|---|
| Intro: *ScaleIQ is led by people who have spent their careers in energy and energy technology. They bring that experience to every company in the group.* | Deck logic (management backgrounds) | Replaces "industry veterans and digital pioneers… innovation, transparency, and operational excellence", which said nothing specific. |
| H2: *How we lead the group* | Ours | Replaces "Our Approach to Leadership". Says what the section is. |
| *Each company leads itself*: keeps its own leaders, clients and IP | Deck ("companies keep delivery leadership, clients and IP") | The one place on this page where independence is stated. |
| *Leaders learn from each other*: across the ScaleIQ universe | Ours (universe term) | Replaces "Investment in Talent", whose text didn't match its title. Explains the ScaleIQ universe on first use. |
| *Close to the energy industry*: which problems matter, which company can solve them | Ours (the energy-company side) | Keeps the two-sided story on this page. Replaces "Operational Resilience", which was vague. |

## Founder's note

**Placement:** the note appears once on the site, in full, at the end of Leadership, in the navy quote-band design the user liked from Culture (gold eyebrow, large quote type, portrait). No menu item of its own (user decision). `#/about/founders-note` still opens Leadership and scrolls to it, so the About button keeps working. The short quote on Culture was removed, so the note is not shown twice.

| Change | Why |
|---|---|
| Removed "at SLB" | Site-wide rule on past-employer names. |
| Removed "real engineering resources for energy companies" | ScaleIQ has no engineers; the companies do the work. |
| Removed "This isn't a project to grow and exit" | Settled: no promises about how long we hold a company. |
| New closing line: *This is the work I want to spend the next part of my career on.* | Ours. Keeps the personal commitment without a hold promise. **Confirm with the founder.** |
| Added the two-sided gap (specialists grow slowly; energy companies can't find them) | Same story as About; Deck logic + our plan. |
| AI paragraph: *AI has moved from pilots into the core of energy operations* | Deck (slide 2, point 01) in the founder's voice. |
| Second belief now says talent works *through the companies in our group* | Keeps the original belief while staying true to "the companies do the work". |
| Cut "not just promises…", "Energy cannot sit this out" | AI-sounding patterns; shorter sentences. |

## Our Culture (talent, founders): "how we work across a group of independent companies"

Order: hero → What we share (three cards) → close to Join Us. All lines are **Ours**: there is no source document for culture.

| Line | Why |
|---|---|
| H1: *How we work across the group* | Culture at ScaleIQ is the habits shared by independent companies. Replaces "The strength of a group, the speed of a small team." |
| Lead: each company keeps its own team and its own way of working; shared habits come from energy, where mistakes are expensive and downtime is not an option | The last idea is kept from the old page; it's true of the industry. |
| 01 *Decisions close to the work* | Matches the independence story. |
| 02 *Depth in one domain* | The deck's "domain-led" idea. |
| 03 *Sharing what works* (the ScaleIQ universe) | Replaces "Investing and engineering together", which implied ScaleIQ engineers. The card art now shows two companies in the group joined by one link. |

**Removed:** the founder quote band (the note now lives on Leadership) and the "Life at ScaleIQ" photo row. The photos were random stand-ins and the captions were "X, not Y" lines. [NEED: real photos of ScaleIQ or group teams, if we want a photo row back.]

## Join Us (talent): "two ways in"

Order: hero → two tabs with an honest empty state → What every role offers.

| Line | Source | Why |
|---|---|---|
| H1: *Careers across the ScaleIQ group* | Ours | The page will post roles for ScaleIQ and, later, for companies in the group (user plan). |
| Leads: roles are posted here; ScaleIQ hires people who find, back and grow companies; the companies hire the engineers, data scientists and domain experts | Ours | Owns-and-connects rule, applied to hiring. |
| Tab *At ScaleIQ*: assess companies and founders, open markets and clients, support companies | Deck logic (corporate development, new markets, operating support) | [NEED: confirm these are the areas ScaleIQ hires for.] |
| Tab *At ScaleIQ companies*: engineering, data and AI roles; real operations; each company hires for its own team | Ours | Replaces the "Engineering" tab, which presented engineering as a ScaleIQ role. |
| Empty state: *No open positions right now.* New roles are posted as they open; send a short note to be considered | Ours | No placeholder posts (user decision): they would look unfinished. Button: *Get in touch about a role* → Contact. |
| What every role offers: work in energy with people who know it; direct access to senior leaders; a place in the ScaleIQ universe | Ours | Replaces "Small, accountable teams" (the group has 715+ people). |

**Later:** when roles exist, each post goes into the matching tab. When the recruitment link is ready, the empty-state button points to it.

---

## Round 2 (2026-12-02): pictures and Join Us

- **Leadership:** the founder now appears once. His note opens the page in the quote-band design, with his name, role and LinkedIn link at the sign-off; the separate founder card is gone. The four other leaders follow under "The leadership team". Portraits reveal on first view (photo uncovered from the bottom while it settles from a slight zoom, then a gold line draws under it, staggered).
- **Culture cards** now each show their own message: 01 a client request decided on site by the company's own leaders, with ScaleIQ kept informed; 02 energy narrowed step by step to one specialism (Energy → Upstream → Drilling → Well completion design); 03 one company's model shared in the group and reused by another company.
- **Join Us:** no split into "ScaleIQ" and "ScaleIQ companies". New hero picture (a profile matched to teams across the group, plus 715+ experts), group numbers (Across the group: 715+, 378+, 171+), and a role finder by field (energy operations, software and product, data and AI, projects and clients, corporate development). Each field shows the work, "No open roles in this field right now" and "Send us your profile"; below, "Don't see your field? Introduce yourself". All lines: Ours, built on approved group figures.
- **Picture direction (user, for the whole site):** product-style card pictures like the Culture cards for content, isometric 3D for larger scenes. Homepage and About pictures to be reworked in that direction.

## Round 3 (2026-12-02): Leadership as a scroll scene

- **First screen:** Rajeev's portrait large on the right; on the left his role, name, the note's opening line and "Read the founder's note".
- **On scroll (desktop, pinned):** the portrait shrinks into the middle of a row of five while the four other leaders slide out from behind it, left and right; the H1 "The Leadership" and intro fade in above. Phones and reduced motion get the finished layout (founder first, then the team), no pinning.
- **Founder's note:** collapsed to its opening line and first paragraph, with "Read the full note" to open it in place. No portrait in it, so his photo appears once.
- **LinkedIn:** one small round "in" icon on each photo's corner (navy on white, gold on hover), replacing the uppercase "LinkedIn Profile" buttons.
- **How ScaleIQ is led** (replaces "How we lead the group"; about ScaleIQ and its leaders, Ours): Built on energy experience · One leader for each lever (business, solutions, new markets, corporate development, taken from the leaders' titles) · Working beside company leaders (they run their company; ScaleIQ brings capital, reach and operating support).

## Round 4 (2026-12-02): Our Culture merged into Join Us

**Decision (user):** Our Culture had no story of its own. There are no verified culture facts, and what is true (companies keep their identity and work together) is already on About. It is merged into Join Us. A separate Culture page can come back once ScaleIQ has real values, practices, photos and quotes to show.

- **Menu and footer:** People & Culture is now Leadership · Join Us. `#/about/culture` still works and opens Join Us at the culture section. The homepage "Read about our culture" link and the Ask ScaleIQ "culture" keyword now point to Join Us. The `culture()` function and `C.culture` copy are kept unused, for the future page.
- **Join Us order:** hero → Our culture: *How we work across the group* (the three card pictures) → Find where you fit → What every role offers → close.
- **The "Across the group" numbers section was removed** (the user didn't want the figures repeated here).
- **Cards, facts only:**
  - 01 *Each company keeps its own way*: own leaders, team and way of working; ScaleIQ backs it (Deck: companies keep leadership, clients and IP). Picture: a company card (own leaders, own team, own clients and IP), with "Backed by ScaleIQ".
  - 02 *Specialists in one part of energy*: every company is a specialist (Deck: domain-focused). Picture: Energy → Upstream → Drilling → Completion design.
  - 03 *Companies work together*: they bring each other in on larger projects; this is the ScaleIQ universe (our plan; the term is approved). Picture: a drilling company and a data & AI company on one joint project.
- *What every role offers*, item 3, is now "Work on real projects for energy companies across the world." (The ScaleIQ universe is no longer repeated there.)
