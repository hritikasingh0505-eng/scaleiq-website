/* The one gold phrase in each page heading (h1 and h2), written *between stars*.
   One phrase per heading at most. Every heading uses the same markup: <em class="gold-t">.
   A heading that is only a name (Leadership, HVMS, Blogs) stays in the dark text colour.
   Change a heading's words? Change them here too. Called by the router each time a page opens. */
window.SXGOLD = (() => {
  const H = `
Why specialist companies *grow slowly*
Why energy companies *can't find them*
From one company to *the ScaleIQ universe*
What our companies change *in energy operations*
Companies in *the ScaleIQ universe*
Results from *live energy operations*
Led by people *from inside energy*
Small teams, *backed by a group*
Where would you *like to start?*
Energy runs on hard problems. *We bring the specialists who solve them.*
Where does your operation *lose its hours?*
One partner, *three ways to engage*
Six weeks of modeling, *now three days*
Built for *your part of energy*
From first conversation to *a system in production*
Why one call reaches *a group of energy specialists*
Bring us the challenge. *We bring the specialists.*
*ScaleIQ* in numbers
We acquire and scale *domain-driven AI companies* for the global energy industry
AI has moved *from pilots to production*
How we *close the gap*
Acquire, federate, *re-rate*
What we *look for*
The ScaleIQ *Model*
How we grow companies: *buy-and-build*, for energy only
A buy-and-build model *built for energy technology*
Five principles behind *every investment*
What founders gain by *joining ScaleIQ*
How ScaleIQ *is led*
Careers across *the ScaleIQ group*
How we work *across the group*
Find where *you fit*
What *every role* offers
Companies that keep their name, and gain *everything else.*
What Oges *has built*
What changes, *and what doesn't*
Proof, not a *pitch deck*
How companies grow inside ScaleIQ, and *the impact they deliver.*
What changes for a company *after it joins*
Every company that joins makes *the portfolio stronger.*
Results from *real projects* delivered by ScaleIQ companies.
Built to hold *more than one company.*
Curious what this looks like for *your company?*
We already speak your *industry's language.*
*Industries* we serve
Why teams choose to work with *ScaleIQ*
Work we have *already delivered*
Software and AI for oil and gas, from *reservoir to retail*
How we help at each stage of *oil and gas*
From surface to reservoir, *every meter instrumented.*
What we bring to *oil and gas*
Oil and gas *case studies*
Build your energy capability center *in India*
How we help you build and run *a GCC*
One capability center, *connected to operations worldwide.*
Why energy companies choose *ScaleIQ for GCCs*
Related *case studies*
Run a diversified energy business *as one*
How we help across *the energy business*
What we bring to *energy companies*
Generation, grid and customers on *one set of data*
Where we help, *from generation to customer*
Generation, storage and demand, *balanced in real time.*
What we bring to *renewables and utilities*
Get your software ready for *real energy sites*
Where we help with *your energy software*
What we bring to *energy ISVs*
Software for oil service companies that run *many jobs at once*
Where we help in *oil service work*
What we bring to *oil service companies*
From one specialist to a *full AI program.*
*Services* we offer
Applications that keep *energy operations running*
How we work on *enterprise applications*
Taking energy AI *from pilot to production*
How we take AI *to production*
Energy specialists who *join your team fast*
How we place *specialists*
Product engineering for *energy software*
How we work with *product teams*
Deploying energy software at *real customer sites*
How we work with *ISV teams*
Changing critical systems *without risking production*
How we approach *technical consulting*
Products for *oil and gas operations*
A control room view of *OgesOne.*
A control room view of *WIPA.*
A control room view of *HVMS.*
A control room view of *Udbhav.*
System *Capabilities*
Planning & *Requests*
Why Energy Companies Choose *HVMS*
Program *Phases*
Phase 1: *Foundation & Activation*
Why Energy Companies Choose *UDBHAV*
Application *Modules*
Opportunity Register *(WSOPP)*
Why Companies Adopt *WIPA*
Integrated *App Ecosystem*
Digital *Oilfield*
Core Platform *Capabilities*
The *Leadership*
Why Digital Transformation *Fails to Deliver* Expected Outcomes in Complex Operations
The Gap Between How *Operations Evolve* and How They Are Managed
How *Decision Context* Breaks Down Across Teams
Why Oil and Gas Operations *Continue to Struggle* Despite Heavy Digital Investment
How the Nature of Work in Oil and Gas Is *Quietly Changing*
Why *Standardization* Remains a Challenge in Oil and Gas Operations
Why Most GCCs Fail to Become *True Extensions* of Global Operations
Udbhav - Creating a Competitive *AI Innovation Ecosystem*
HVMS – Transforming Fleet Operations into a *Data-Driven Enterprise Capability*
AI-Based Reservoir Modeling – Turning Subsurface Data into a *Real-Time Decision System*
Upstream Command & Control – Unifying Siloed Field Data into *Executive Decision Intelligence*
Drilling Optimization – Managing the Complexity of *Real-Time Well Construction*
Completion String *Design Optimization*
Completion Tool Standardization Across *Multi-Well Operations*
Completion Tool *Inventory Intelligence* Platform
Completion Tool Analytics for *Engineering Operations*
AI-Powered *Risk Detection* in Oil and Gas Operations
Digitizing Safety Observations with *Computer Vision*
AI-Driven *Safety Intelligence* Platform
*Safety Card Digitization* for Oil and Gas Operations
*Predictive Safety Risk Analytics* for Oil and Gas Operations
Digitizing Well Intervention *Opportunity Management*
Optimizing *Well Intervention Planning* and Unit Utilization
Well Intervention *Performance Analytics* and Reporting
Bring us the problem. *We bring the specialists.*
From your problem to *the right specialists*
Tell us what *you are working on*
What energy teams *ask us first*
Keep your company. Grow it with *a group behind you.*
What stays yours, *and what we add*
From first conversation *to day one*
Start a *confidential conversation*
What founders *ask us first*
Backing the engineers who *keep the world’s energy running*
Three lines that *explain ScaleIQ*
From first conversation *to data room*
What investors *ask us first*
Two strengths. *One partnership.*
What *each side* brings
Kinds of *partnership*
Start a *partnership*
What partners *ask us first*
Terms of *Use*
Privacy *Policy*`;
  const clean = s => s.replace(/\s+/g, ' ').trim();
  const MAP = new Map(H.split('\n').map(clean).filter(Boolean).map(l => [l.replace(/\*/g, ''), l.split('*')[1]]));
  // put the gold on one heading: remove any gold it already has, then wrap the phrase (it may run over several lines)
  function mark(h) {
    h.querySelectorAll('em, .gold-t').forEach(e => e.replaceWith(...e.childNodes)); h.normalize();
    const phrase = MAP.get(clean(h.textContent)); if (!phrase) return;
    const at = [], w = document.createTreeWalker(h, 4); let n, s = '';
    while ((n = w.nextNode())) for (let i = 0; i < n.data.length; i++) { const c = /\s/.test(n.data[i]) ? ' ' : n.data[i]; if (c === ' ' && (!s || s.endsWith(' '))) continue; s += c; at.push([n, i]); }
    const from = s.indexOf(phrase); if (from < 0) return;
    const parts = new Map(); at.slice(from, from + phrase.length).forEach(([t, i]) => { const p = parts.get(t); if (p) p[1] = i + 1; else parts.set(t, [i, i + 1]); });
    parts.forEach(([a, b], t) => { if (!t.data.slice(a, b).trim()) return; const r = document.createRange(); r.setStart(t, a); r.setEnd(t, b); const em = document.createElement('em'); em.className = 'gold-t'; r.surroundContents(em); });
  }
  // the two home headings that animate word by word carry their own gold word
  const apply = root => root.querySelectorAll('h1, h2').forEach(h => { if (!h.closest('.sxh, #how, #rethink') && !h.querySelector('[class*="sxh-"]')) mark(h); });
  return { apply, mark };
})();