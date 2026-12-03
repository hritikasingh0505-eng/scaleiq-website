# Homepage content brief (for Codex)

**Task:** replace the homepage text with the copy below. **Text only.**

**Do not change:** layout, CSS, class names, ids, HTML structure, images, or animation code, except for the three code changes this brief lists (hero lines, 3D pop-up notes, Oges chips).

**Method:** each change is a FIND → REPLACE pair. FIND is the exact current text in the named file. Replace it exactly. If a FIND text is not found, stop and report it. Do not guess.

Background rules: `docs/content/messaging-guide.md`.

---

## The story (why this order)

| # | Section | Side | Job |
|---|---|---|---|
| 1 | Hero | Both | Tagline plus what ScaleIQ is |
| 2 | Navy scroll story (3 screens) | Both | The gap: specialists grow slowly, energy companies can't find them. ScaleIQ fills it for both |
| 3 | 3D universe (Acquire → Federate → Re-rate) | Portfolio companies | How the model works |
| 4 | 4 cards: what it means to be a ScaleIQ company | Portfolio companies | What a company gains and keeps |
| 5 | Workflow section (3 stages) | Energy companies | What changes in their operations |
| 6 | Case studies (low-key) | Energy companies | Proof, shown as ScaleIQ case studies |
| 7 | Our companies | Close | The group, with Oges as one example and no limelight |
| 8 | Leadership and numbers | Close | Who runs it, plus group figures |
| 9 | Final call to action | Close | One door for each side |

---

## 1. Hero: `src/scripts/sections/hero.js`

The H1 "Investing today, building for tomorrow" **stays as it is.**

**Code change:** the subheading must not change during the animation. Replace the three `sxh-sub` lines with one subheading. Then check `sxHeroInit()` and the CSS for anything that reveals `.sxh-sub` lines or `.sxh-later` one by one. Make the subheading, supporting text and buttons visible from the start, and leave the 3D animation itself running. Keep the change to the smallest one that works.

FIND
```
<p class="sxh-sub">Long-term capital for energy technology companies.</p><p class="sxh-sub">Energy customers and engineering teams to help them grow.</p><p class="sxh-sub">A portfolio built for the long term.</p>
```
REPLACE
```
<p class="sxh-sub">We acquire and scale domain-driven AI companies for the global energy industry.</p>
```

FIND
```
Many energy technology companies struggle to grow alone. ScaleIQ gives them long-term capital, energy customers and engineering teams, and keeps them independent.
```
REPLACE
```
Specialist companies gain the capital and reach to grow. Energy companies get one place to find the experts they need.
```

FIND `Discuss joining ScaleIQ <span` → REPLACE `Talk to us about joining <span`

Leave "See our work" and the Ask ScaleIQ box unchanged.

---

## 2. Navy scroll story: `src/scripts/sections/about.js`

**Screen 1 stays exactly as it is** (approved by the CEO).

**Screen 2:** the specialists' side, lightly refined.

FIND
```
<h2>Why energy technology companies struggle to grow</h2>
      <p>The product is rarely the problem. Growing alone is.</p>
      <ul class="sx-points"><li>Growth capital often costs you control.</li><li>Large energy customers take years to win.</li><li>Every team must be built from scratch.</li><li>Many investors plan to sell within a few years.</li><li>Keeping up with AI is expensive.</li></ul>
```
REPLACE
```
<h2>Why specialist companies grow slowly</h2>
      <p>The product is rarely the problem. Growing alone is.</p>
      <ul class="sx-points"><li>Growth capital often costs you control.</li><li>Large energy clients take years to win.</li><li>Every team has to be built from scratch.</li><li>Keeping up with AI takes heavy investment.</li></ul>
```

**Screen 3:** the energy companies' side, then the answer for both.

FIND
```
<h2>What your company gets from ScaleIQ</h2>
      <p>What you need to grow, while you keep what you built.</p>
      <ul class="sx-points"><li>Long-term capital.</li><li>Access to large energy customers.</li><li>Engineering, data and AI teams already in place.</li><li>Leaders with 250+ years of combined energy experience.</li><li>Your name, your team and your decisions stay yours.</li></ul>
      <p class="sx-note">Energy companies can also work with our group on their technology projects. <a href="#/services">See our services &rarr;</a></p>
```
REPLACE
```
<h2>Why energy companies can't find them</h2>
      <p>The other side feels the same gap.</p>
      <ul class="sx-points"><li>Complex AI work needs people who know the domain.</li><li>Large IT firms are slow to show value.</li><li>The specialists who know the work are small and hard to find.</li><li>Managing many small vendors takes time.</li></ul>
      <p class="sx-note"><b>ScaleIQ fills that gap, for both sides.</b></p>
```

**Progress labels** (the small rail):

FIND
```
<span class="sx-mono">About ScaleIQ</span></li><li><div class="sx-bar"><i></i></div><span class="sx-mono">For Investors</span></li><li><div class="sx-bar"><i></i></div><span class="sx-mono">For Clients</span>
```
REPLACE
```
<span class="sx-mono">Our belief</span></li><li><div class="sx-bar"><i></i></div><span class="sx-mono">Specialists</span></li><li><div class="sx-bar"><i></i></div><span class="sx-mono">Energy companies</span>
```

---

## 3. 3D universe: `src/scripts/sections/buy-build-model.js`

Keep the heading "From one company to the ScaleIQ universe". The step names come from the investor deck. The animation will be updated later, so do not touch it.

FIND
```
['01', 'Acquire', 'We buy energy technology companies across oil and gas, renewables, pipelines and monitoring.'],
    ['02', 'Grow', 'We back each company with capital, people, new clients and a network of peer companies.'],
    ['03', 'Connect', 'Our companies work together in the ScaleIQ universe. We bring them energy clients, served by one company or several together.']
```
REPLACE
```
['01', 'Acquire', 'We buy profitable, domain-focused AI and software companies in energy.'],
    ['02', 'Federate', 'Each company joins the group under its own name. Together they sell through one enterprise sales team, with shared governance and partners.'],
    ['03', 'Re-rate', 'Each company moves toward complex, higher-value AI work, delivered as software, with AI built into every solution.']
```

FIND
```
<p class="lead">ScaleIQ is a private equity firm focused on energy technology. We acquire companies and back them for the long term.</p>
```
REPLACE
```
<p class="lead">We bring specialist energy AI companies into one connected group: the ScaleIQ universe. It works in three steps.</p>
```

FIND `ScaleIQ acquires them, helps each grow on its own, and they connect with each other.`
REPLACE `ScaleIQ acquires them, joins them in one group, and they move toward higher-value work together.`

**Code change: remove the pop-up notes during the animation.** In `sxModelInit` / the scene code (around the `note(` calls, near the text "Served by our company", "New clients" and "Peer network"), stop all `note(...)` tags from being created or shown. The simplest fix is to make the `note` helper do nothing. Change nothing else in the animation.

---

## 4. Four cards: `src/scripts/sections/how-we-work.js`

Keep the heading "What it means to be a ScaleIQ company". Each card's title appears twice (in the tab and in the h3), so change both.

| Card | FIND (title text, both places) | REPLACE title | REPLACE the `<p>` text inside that card |
|---|---|---|---|
| 01 | `Keep building what you already built.` | `Keep what you built` | Your company keeps its name, its leaders, its clients and its IP. You keep running it, with a larger group behind you. |
| 02 | `Open doors you couldn&#39;t reach alone.` | `Reach larger clients` | One enterprise sales team works across the group. It puts your product in front of large energy clients and new markets that would take years to reach alone. |
| 03 | `Grow with permanent capital behind you.` | `Capital to invest in AI` | ScaleIQ invests in new AI products built on your domain knowledge, and in the people who deliver them. |
| 04 | `Join a network of founders already playing at this level.` | `Peers who have done it` | Leaders of other ScaleIQ companies, and a senior team from the energy industry, who have faced the same growth decisions. |

Replace each card's whole old `<p>…</p>` paragraph with the new text.

Buttons:
- FIND `Become our portfolio company <span` → REPLACE `Start a confidential conversation <span`
- FIND `See our impact &amp; growth</a>` → REPLACE `See how companies grow with us</a>`

---

## 5. Workflow section: `src/scripts/sections/impact.js`

The images and design stay.

FIND
```
<span class="eyebrow">Impact</span><h2 id="sx-imp-h">What changes for the energy companies <em>we work with</em></h2>
```
REPLACE
```
<span class="eyebrow">For energy companies</span><h2 id="sx-imp-h">What our companies change <em>in energy operations</em></h2>
```

| Stage | FIND `h:` | REPLACE `h:` | REPLACE `p:` |
|---|---|---|---|
| 1 | `Fewer manual workflows` | `Less manual work` | Field and office processes that ran on spreadsheets and phone calls now run on their own. |
| 2 | `Knowledge that stays` | `Knowledge that stays` | What your engineers know is captured and shared, so it stays when they move on. |
| 3 | `Real-time visibility` | `A live view of operations` | Your teams see production data as it happens, and act on it straight away. |

---

## 6. Case studies: `src/scripts/sections/case-studies.js` (low-key)

FIND `<span class="eyebrow">From our case studies</span>` → REPLACE `<span class="eyebrow">ScaleIQ case studies</span>`

The heading "Results from live energy operations" stays. Do not mention Oges in this section.

---

## 7. Our companies: `src/scripts/app.js`, inside `function home()`

FIND
```
${secHead('Our Companies', 'Our portfolio companies, <em class="gold-t">starting with Oges</em>', '<p class="lead rv">ScaleIQ is a growing group of energy-technology companies, trusted by operators who can\'t afford downtime.</p>')}
```
REPLACE
```
${secHead('Our companies', 'Companies in <em class="gold-t">the ScaleIQ universe</em>', '<p class="lead rv">Each company in the group is a specialist in its part of energy, from oil and gas to renewables and power.</p>')}
```

FIND
```
<h3>Oges</h3><p>Oges builds software that keeps oil and gas operations running. Public sector operators, drilling contractors and service vendors use it.</p><div class="chips">${PROD.map(k => `<a class="chip" href="#/products/${k}">${E(PROD_N[k])}</a>`).join('')}</div><div class="l2"><a href="#/about/companies">See Oges and its products ${A}</a></div>
```
REPLACE (code change: the product chips are removed, so Oges gets less limelight)
```
<h3>Oges</h3><p>Software for oil and gas operations.</p><div class="l2"><a href="#/about/companies">See all our companies ${A}</a></div>
```

---

## 8. Leadership and numbers: `src/scripts/sections/leadership.js`

| FIND | REPLACE |
|---|---|
| `Led by people who have worked inside energy` | `Led by people from inside energy` |
| `Our leaders are energy industry veterans who know how operations really work.` | `Our senior team has spent decades in energy and energy technology. They guide every company in the group.` |
| `Small teams with the backing of a group` | `Small teams, backed by a group` |
| `Small, accountable teams with shared expertise, focused on getting things done.` | `Each company keeps small, accountable teams, with experts across the group to call on.` |
| `'Global Energy Experts'` | `'Energy technology experts across the group'` |
| `'Years of cumulative energy tech and leadership experience'` | `'Years of combined leadership experience in energy'` |
| `'Customers in energy and associated companies'` | `'Customers in energy and related industries'` |

---

## 9. Final call to action: `src/scripts/app.js`, the `rethink` line

FIND
```
<h2>Let’s scale with<br>intelligence.</h2><div class="rt-side"><p class="lead">For founders ready for their next stage, and for energy companies with a hard problem to solve.</p>
```
REPLACE
```
<h2>Two ways<br>to start.</h2><div class="rt-side"><p class="lead">Founders ready for their next stage can talk to us about joining. Energy companies with a hard problem can tell us what they need.</p>
```

The buttons "Talk to us about joining" and "Bring us a problem" stay.

---

## 10. Page title and search description

Change these in **both** `src/index.html` (the `<title>` and `meta name="description"`) and `src/scripts/data/copy.js` (the `'/':` entry):

- Title: `ScaleIQ | Acquiring and Scaling AI Companies for Energy`
- Description: `ScaleIQ acquires and scales specialist AI companies for the energy industry, and gives energy companies one place to find them.`

Also in `src/scripts/app.js`, `home()` return: replace `'AI Services Partner for the Energy Industry | ScaleIQ'` with the same title.

---

## Final check before opening the PR
- Search `src/` for these words. None may remain on the homepage: `permanent capital`, `private equity`, `AI Services Partner`, `starting with Oges`, `For Investors`.
- Run `npm run build` (or `npm run dev`) and confirm there are no errors.
- Open the pull request into `aastha_content`, with a list of every change made.
