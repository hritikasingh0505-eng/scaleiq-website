# Ask ScaleIQ: questions and where they go

The Ask ScaleIQ box sits in the homepage hero. A visitor types a question; the box opens the page that answers it.

**The one file to edit:** `src/scripts/data/ask.js`. This page is a readable copy of it (2026-12-07).

## How a question finds its page

- Each page has **phrases** (3 points each when the question contains one) and **words** (1 point each; singular and plural both count, so *company* also matches *companies*).
- The page with the most points wins. On a tie, the page higher in the table below wins.
- No points at all: the box says it couldn’t find a page and links to Contact Us.

## Questions the box types by itself

They follow the hero animation: as the visitor scrolls, the box switches to questions about what the city is showing.

| Hero shows | Questions typed in the box |
|---|---|
| the energy market | What does ScaleIQ do?<br>Which energy sectors does ScaleIQ work in? |
| the scans: what each company is | What does ScaleIQ look for in a company?<br>Does ScaleIQ only acquire technology companies? |
| the shortlist | How do I become a ScaleIQ portfolio company?<br>How long does the process take? |
| the chosen companies | Does ScaleIQ take a majority stake?<br>Do companies keep their own name? |
| the group linking up | What do portfolio companies receive after joining?<br>How do ScaleIQ companies work together?<br>How many portfolio companies does ScaleIQ have? |

## Pages, their prepared questions, and the matching rules

| Page | Prepared questions | Phrases (3 points) | Words (1 point) |
|---|---|---|---|
| **For Investors** `/contact/investors` | How can I invest in ScaleIQ? | invest in scaleiq, investing in scaleiq, funding scaleiq, raise capital, limited partner | investor, lp, fundraise, fundraising |
| **For Partners** `/contact/partners` | How can my company partner with ScaleIQ? | partner with scaleiq, partner with you, become a partner | partnership, reseller, alliance, partner |
| **For Founders** `/contact/founders` | How do I become a ScaleIQ portfolio company?<br>How long does the process take? | how do i become, become a scaleiq, become a portfolio, join scaleiq, want to join, sell my company, acquire my company, how long does, how long will, process take, i am a founder, i'm a founder | sell, selling, process, apply |
| **Impact & Growth** `/about/impact` | What do portfolio companies receive after joining? | after joining, what happens after, what do i get, what do companies get, business development | receive, benefit, impact, growth, support, resource, capital, scale |
| **Founder's Note** `/about/founders-note` | Tell me about ScaleIQ's founder | who started, who founded, scaleiq's founder, the founder, founders note, founder's note | founder, ceo |
| **Leadership** `/about/leadership` | Who's on ScaleIQ's leadership team? | management team, who runs, leadership team | leadership, leader, management, director, board |
| **Join Us** `/about/join-us` | Is ScaleIQ hiring? | work at, work for, join the team, open roles, what's it like to work, work environment | career, job, hiring, role, vacancy, internship, culture, recruit |
| **Our Companies** `/about/companies` | How many portfolio companies does ScaleIQ have?<br>What does ScaleIQ look for in a portfolio company?<br>Does ScaleIQ only acquire technology companies?<br>Does ScaleIQ take a majority stake?<br>Do companies keep their own name?<br>Tell me about Oges<br>What companies are in your portfolio? | how many, number of companies, look for, look at, what kind of companies, does scaleiq acquire, only acquire, majority stake, how much equity, keep their, own name | portfolio, company, own, owned, stake, equity, ownership, criteria, qualify, oges, wipa, hvms, udbhav, brand, independent |
| **Our Services** `/services` | What services does ScaleIQ offer? | what services, operations offer, what can you do | service, offer, offering |
| **Whom We Serve** `/serve` | Can ScaleIQ build software for my energy company?<br>Which energy sectors does ScaleIQ work in? | build software, digital partner, engineering partner, ai partner, ai services, who do you work with, energy company | serve, client, customer, sector, industry, oil, gas, renewable, utility, utilities, power, software |
| **Case Studies** `/resources/case-studies` | Can I see examples of your work? | case study, case studies, examples of your work, past projects | case, example, result, project, proof |
| **Blogs** `/resources/blogs` | Does ScaleIQ have a blog? | – | blog, article, insight, news, read |
| **About** `/about/overview` | What does ScaleIQ do?<br>What's ScaleIQ's investment approach?<br>How do ScaleIQ companies work together?<br>How does ScaleIQ make money? | who is scaleiq, what is scaleiq, tell me about scaleiq, what does scaleiq do, business model, make money, investment approach, investment policy, how does scaleiq invest, how we grow, work together, scaleiq universe | about, invest, investment, strategy, model, federate, universe, mission, vision, history |
| **Contact Us** `/contact` | How do I contact ScaleIQ?<br>Where is ScaleIQ based? | get in touch, talk to someone, where is scaleiq, where are you | contact, email, phone, call, address, office, located, location, based, meeting |

Every prepared question above is checked to open its own page.
