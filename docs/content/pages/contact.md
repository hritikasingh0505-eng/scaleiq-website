# Contact pages: story, copy and the reason for every line (round 4)

Live copy: `src/scripts/data/contact.js` (`SXCT`). Layout: `contact()`, `investors()`, `founders()`, `partners()`, the scenes `KS` / `ksScene()`, the letter `kxLetter()` in `src/scripts/app.js`. Styles: `src/styles/contact.css`.

**Source key:** **Deck** = approved deck or teaser wording (Original version). **Deck logic** = the deck's idea in website words. **Ours** = written for the site.

## Rules these pages follow
- One reader per page. Each section answers the question that reader has at that point; if it answers none, it is cut.
- People appear only as an email address. No photos, roles or team cards (the Leadership page does that).
- No repeated group figures (they already appear 3–4 times across the site), no reply times, no confidential deck figures, no partner names until signed. The phone number appears once, on Contact Us.
- No chatbot and no survey. The first screen is a calm scene. The action comes later, as a **letter**, which is how senior people write to each other.
- Headings are 2–7 words. "Keeps leaders, clients and IP" appears once per page. ScaleIQ owns and connects; the companies do the work.

## The first screen: a scene for each page
Each scene uses the homepage's visual language: a light grid floor, white tiles with gold tops, navy line icons, the navy ScaleIQ hub with the gold IQ mark, and gold dotted routes with signals running along them. Each scene shows its page's message in three labels at most.
The hub is a white building with the ScaleIQ wordmark on its front face, never a tag above it. Labels sit beside the outer edge of their tile (or below the front tile), so no label covers the scene.

| Page | What the scene shows | Why |
|---|---|---|
| Contact Us | Energy assets (rig, tank, turbine) labelled *Your challenge* send a signal through *ScaleIQ* to *Specialist companies* | The whole offer in one picture: we route the problem to the right specialists. |
| For Investors | Companies join the hub (*Acquire*), connect through it (*Federate*), and gold bars rise (*Re-rate*) | The deck's model, shown without numbers. |
| For Founders | *Your company* keeps its own dashed gold ring, its identity, while *Global sales*, *AI investment* and *New markets* flow to it through ScaleIQ | "Keep your company, grow it with a group behind you", shown. |
| For Partners | *Your strengths* and the *ScaleIQ group* joined by a bridge labelled *Together*, with signals in both directions | An equal handshake: value flows both ways. |

## The letter (replaces the form)
- **Why a letter:** a serious first contact. It reads like correspondence, not a survey, and the fields sit inside sentences.
- **Greeting:** a team, never a person ("Dear ScaleIQ team", "Dear ScaleIQ leadership", "Dear ScaleIQ partnerships team"). Only the To line shows the email.
- **Header:**
  - To, the right inbox, with a *Confidential* tag on Investors and Founders.
  - Subject, written automatically from the answers.
  - A small route line (Your letter → ScaleIQ → the right team), whose signal runs again whenever the letter changes.
- **Layout:** punctuation stays with its blank, so a line never starts with a comma. Each sentence is its own line, blanks grow with what is typed, and spacing is even.
- **Choices:** every dropdown ends with "other, type your own", which turns it into a blank for the visitor's own words, with a small arrow to go back to the list.
- **Letterhead:** the ScaleIQ wordmark (gold Orbitron), Gurugram and the website, and today's date, set like real correspondence. The body is in a serif with fine underlined blanks.
- **Reference:** `SIQ-<page>-<YYMMDD>`. The page codes are BD (Contact Us), INV (Investors), FDR (Founders) and PTR (Partners), and the date is the day the letter is sent, for example `SIQ-INV-261203`. It shows on the letter and starts the email subject (`[SIQ-INV-261203] Investor conversation`), so the team can search for it and log it. A running number can replace the date once the backend exists (decision 2026-12-03).
- **Footer (one line):** *Let's scale with intelligence.* (the deck's closing line) · scaleiqglobal.com · contact@scaleiqglobal.com · Page 1 of 1. Narrower screens drop the website, then everything except the page number.
- **Signature:** the email sits in a signature block (name, role and organisation filled from the letter, then the work email), the way a real letter ends. There is no "you can reach me at", so nothing reads as a task for our team.
- **Sending:** the letter goes out as written, to the right person: Contact Us → chitwan.garg@, Investors → rajeev.sonthalia@, Founders → contact@, Partners → rajvardhan.singh@. For now it opens the visitor's email app; a backend can replace that step later without changing the page.

## Contact Us (reader: an energy company)
*Their question: can they solve my problem with people who know my domain?*

| Part | Line | Source | Why |
|---|---|---|---|
| H1 | *Bring us the problem. We bring the specialists.* | Ours | The offer in one line, with both halves of owns-and-connects: the client brings the problem, the group brings the people. |
| Lead | *…problems in the reservoir, the well, the plant and the grid. We match each one to the company in our group that knows that work best.* | Deck logic ("people who know the reservoir, the well and the plant") | Names the domain so energy teams recognise themselves, and says how we answer. |
| Button | *Write to us* | Ours | Plain and direct; jumps to the letter. |
| How it works | *From your problem to the right specialists*: describe → we match → you work with people who have done it | Ours | Answers "what happens if I write?" before we ask them to write. |
| Letter heading | *Tell us what you are working on* | Ours | Invites, does not demand. |
| Letter | role, company, area, the challenge in one sentence, its stage, the help wanted, *We would value your view on it.* | Ours | Gives our team what it needs to route the problem, in the client's own words. |
| Side | General enquiries (contact@ and the phone number), Office address | — | The only place the phone number appears. |
| FAQ | domain people or a general IT team, who does the work, start small, existing systems, data and NDA, regions, past work | Deck (regions) / Ours | Their remaining doubts. **Confirm:** the NDA promise and "works with the systems you already run". |

## For Investors
*Their question: is this worth my time, and how do I engage properly?*

| Part | Line | Source | Why |
|---|---|---|---|
| H1 | *Backing the engineers who keep the world's energy running* | Deck cover | Approved wording; carries the mission. |
| Lead | *…acquires and scales domain-driven AI companies… We would welcome the chance to walk you through the opportunity.* | Deck + Ours | The definition, then a respectful invitation. |
| Button | *Start a conversation* | Ours | Never "request". |
| Thesis | *Three lines that explain ScaleIQ*: AI in production · domain experts sit in small specialists · ScaleIQ acquires, connects and scales them | Deck logic | An investor's first filter is the thesis and its timing. |
| Engage | *From first conversation to data room*: founder conversation with the deck → NDA → data room | Teaser ("NDA → meeting → data room") | Shows the respectful process, and that the numbers exist but are kept private. |
| Letter | firm and type, focus, what they want to understand, *I would welcome a conversation with your founder, and a copy of the investor deck.* Signed *Kind regards*. | Ours | Written as one investor writes to a founder. |
| FAQ | roll-up or not, why now, who is behind it, proof, overpaying, founders after the deal, where the numbers are | Deck logic | What they would ask in a first meeting. |

## For Founders
*Their question: will I lose what I built, and is it safe to even talk?*

| Part | Line | Source | Why |
|---|---|---|---|
| H1 | *Keep your company. Grow it with a group behind you.* | Ours (Deck logic) | Fear of losing the company comes first, so the headline answers it. |
| Three promises | *No commitment* · *Confidential* · *With leadership* | Ours | The biggest reason a founder doesn't write is fear of exposure, so this comes straight after the hero. |
| Stays / adds | leaders and team, clients, name and IP / sell more, sell new, deliver for less | Deck | The deal logic, both sides at once. |
| Steps | *From first conversation to day one*: conversation → domain-led assessment → day-one value plan → join | Deck framework terms | Nothing hidden about what happens next. |
| Letter | role, company, team size, area, what they build, their priority, *I would like a confidential first conversation.* Marked Confidential, *Send in confidence*. | Ours | Lets a founder open the door without exposing much. |
| FAQ | commitment, will clients or team hear, control, name, people, gains beyond capital, valuation, not yet profitable | Deck logic / Ours | The founder's private worries, answered plainly. |

## For Partners
*Their question: what do we get, and is this a real two-way deal?*

| Part | Line | Source | Why |
|---|---|---|---|
| H1 | *Two strengths. One partnership.* | Ours | Equal footing from the first line. |
| Lead | *…as equals. You bring what you do best, we bring specialist energy companies and the clients they serve, and each side makes the other stronger.* | Ours | The handshake in one sentence. |
| Exchange | *What each side brings*: you bring / together / ScaleIQ brings, with signals flowing both ways | Deck "Enabled by" categories, no names | The core of a partnership is what each side gives. |
| Kinds | technology platforms, AI and model partners, market partners | Deck logic | Helps them see where they fit. |
| Letter | role, organisation, what they bring, the opportunity, *I would be glad to explore it with you.* | Ours | Starts as an equal proposal. |
| FAQ | what we get, competing with each other, who delivers, the commercial side, the first project, regions, current partners (named once final) | Ours | **Confirm:** "where there is overlap, we agree how to handle it up front". |
