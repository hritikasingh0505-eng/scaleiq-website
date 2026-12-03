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
*Proof*, not promises
Digital and AI solutions for oil and gas, across *the full value chain*
How we help at each stage of *oil and gas*
From surface to reservoir, *every meter instrumented.*
How we support *oil and gas companies*
Oil and gas *case studies*
Setting up and running energy capability *centers in India*
How we help you build and run *a GCC*
One capability center, *connected to operations worldwide.*
Why energy companies choose *ScaleIQ for GCCs*
Related *case studies*
Connecting the businesses of *diversified energy companies*
How we help across *the energy business*
How we support *energy companies*
Digital foundations for *renewables and utilities*
Where we help, *from generation to customer*
Generation, storage and demand, *balanced in real time.*
How we support *renewables and utilities*
Product engineering and energy expertise *for energy ISVs*
Where we help with *your energy software*
How we support *energy ISVs*
Digital solutions for *oil service companies*
Where we help in *oil service work*
How we support *oil service companies*
The full energy technology stack, *one standard.*
*Services* we offer
When Digital Needs to Perform *in Real-World Conditions*
How We Approach *Enterprise Engineering*
Driving Measurable *Business Value from AI*
How We Deliver *Value Through AI*
Critical Initiatives *Need Immediate Expertise*
How We Deliver *Staff Augmentation*
Accelerating *Product Evolution*
How We Deliver *Product Engineering*
Supporting Energy ISVs *Inside Complex Environments*
How We Deliver *Professional Services* for Products
Modernizing Technical Environments *Without Disruption*
How We Approach *Technical Consulting* in Energy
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