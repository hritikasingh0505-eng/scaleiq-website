/* Website copy, rewritten to the ScaleIQ Website Content Writing Rulebook (Nov 2026):
   - about half the words, sentences of 15–20 words, one idea per paragraph
   - headings say what is below, key words first; no hype, idioms or clever phrases
   - conclusion first; buttons say exactly what happens next
   - every page has its own title ("Topic | ScaleIQ") and search description
   Facts, names and numbers are unchanged from the approved source copy (scaleiqglobal.ogesone.com).
   Loaded after content.js and pages.js; it overwrites their wording only. */
(function (C, P) {
  const set = (o, v) => Object.assign(o, v);

  /* ---------- About ---------- */
  set(C.who.sections[0], { h: 'Why ScaleIQ exists: energy technology has fallen behind', p: [
    'Smaller and mid-sized energy companies have modernized with far less support than other industries. Teams work in silos, and the same digital problems get solved again and again.',
    'Oil and gas operations are tightly connected: field work, engineering, enterprise systems, safety and regulation. Most modernization fixes one piece at a time. ScaleIQ backs companies that treat it as one connected problem.'] });
  set(C.whatwedo, { h: 'We help energy companies modernize and grow.', h2: 'Who we work with: portfolio companies and clients',
    std: 'Both get the same standard: real energy industry depth, not generalist guesswork.' });
  set(C.grow, {
    h: 'How we grow companies: buy-and-build, for energy only',
    gm_h: 'A buy-and-build model built for energy technology',
    gm_p: 'We back energy-technology companies with strong products and give them permanent capital to grow. They keep their name, leadership and independence.',
    look_h: 'What we look for in a company',
    pr_h: 'Five principles behind every investment',
    why_h: 'What founders gain by joining ScaleIQ',
    num_h: 'ScaleIQ in numbers',
    talk_h: 'Talk to Rajvardhan Singh, Corporate Development',
    talk_p: 'He is the first conversation for founders thinking about what comes next.',
    talk_c: 'Talk to Corporate Development' });
  const pr = [
    ['Domain driven', 'Shaped by real operators.', 'We work with oil and gas experts before proposing any solution. Real constraints and risks shape every product decision.'],
    ['Focused, high-impact AI', 'AI tied to outcomes.', 'Every portfolio company puts AI where it changes operational or commercial results, not into experiments that never ship.'],
    ['Outcomes over offerings', 'We solve the whole problem.', 'Our companies solve problems end to end instead of selling a fixed menu of services.'],
    ['One cohesive system', 'One standard across the group.', 'Capabilities and expertise follow one group-wide standard, so data stays consistent and architecture holds up.'],
    ['Deep data engineering', 'Connecting the data operations depend on.', 'Our companies connect scattered upstream, midstream and downstream data into one trusted, governed source.']];
  C.grow.principles.forEach((p, i) => set(p, { t: pr[i][0], s: pr[i][1], d: pr[i][2] }));
  P.about.nav = [['purpose', 'Why we exist'], ['model', 'Our model'], ['what', 'Who we work with'], ['grow', 'How we grow'], ['founder', "Founder's note"]];
  set(P.about, {
    model_h: 'Our model: permanent capital, no five-year exit',
    model_p: 'We follow a buy-and-build model made for energy technology. Companies keep their name, leadership and independence, and gain what they could not build alone.',
    flow: [['Back', 'Founder-led energy-technology companies with strong products and paying customers.'], ['Keep', 'Their name, leadership and independence.'], ['Add', 'Permanent capital, shared infrastructure and group-wide business development.'], ['Compound', 'Growth through a network of peer companies.']],
    lead_h: 'Our leaders have worked inside energy',
    lead_p: 'ScaleIQ is led by people who spent their careers in energy and energy technology. That experience shapes every company we back and every project we take on.' });
  set(P.about.what_tabs[0], { k: 'For companies we back', h: 'Grow with permanent capital and keep control',
    p: 'You have a proven energy-technology product, paying customers and a strong team. ScaleIQ gives you permanent capital and a wider network to grow. You no longer have to choose between giving up control and growing slowly.',
    link: ['See our portfolio companies', '/about/companies'] });
  set(P.about.what_tabs[1], { k: 'For companies we build for', h: 'Technology built by teams who know energy',
    p: 'You run an oil and gas company, a GCC, an energy major, or a renewables or utilities business. Our portfolio companies deliver technology built around how your operations really work. Their teams already know upstream, midstream and downstream workflows.',
    link: ['See our services', '/services'] });
  /* Founder's note (refined Dec 2026). Shown once, at the end of the Leadership page, in the quote-band design.
     Rationale and sources: docs/content/pages/people-culture.md */
  set(C.founder, { h: 'Three decades in the energy industry show you where the real gaps are.',
    p: ['I spent most of that time in global technology leadership, working with operators of every size. Some were the largest majors. Others ran on a fraction of their resources.',
      'The same pattern showed up everywhere. Energy companies, especially small and mid-sized ones, were trying to modernize with less support than other industries take for granted. Teams worked in silos and budgets were thin. The same digital problems were solved again and again by companies that could have shared the effort.',
      'Today AI has moved from pilots into the core of energy operations. The work that matters most is complex. It needs people who understand how wells, plants and grids really run.',
      'Those people often work in small, specialist companies. Their knowledge is deep, but on their own they grow slowly. The energy companies that need them struggle to find them, or to trust a small firm with a large project.',
      '**ScaleIQ exists to close that gap.** We bring specialist energy AI companies together in one group, the ScaleIQ universe. Each company keeps its own leaders, clients and IP, and gains the reach and backing to grow. Energy companies get one place to find the specialists they need.',
      'There is a second belief behind ScaleIQ. Some of the best talent in energy technology works far from where people expect to find it. Through the companies in our group, that talent can work on the problems that matter most, for energy companies anywhere in the world.',
      'This is the work I want to spend the next part of my career on.'],
    by: 'Rajeev Sonthalia', role: 'Founder & CEO' });

  /* About page (#/about/overview), written as one story (Dec 2026, see docs/content/messaging-guide.md):
     who we are → why we exist → our model → the two sides we work with → how we invest → proof → people → next step.
     ScaleIQ owns and connects; the companies in the group do the work. */
  P.aboutStory = {
    hero: { k: 'About ScaleIQ', h: 'We acquire and scale domain-driven AI companies for the global energy industry',
      p: 'We bring specialist energy AI companies together in one group, the ScaleIQ universe. Each company gains the reach and the AI investment to grow, and energy companies get one place to find the specialists they need.' },
    why: { k: 'Why ScaleIQ', h: 'AI has moved from pilots to production', p: [
      'Energy companies now run AI in their core operations. The work that matters most is complex, and it needs people who know the domain.',
      'That knowledge often sits in small, specialist companies. On their own, the specialists grow slowly, and energy companies struggle to find them or to trust a small firm with a large project.',
      'ScaleIQ closes that gap, for both sides.'] },
    model: { k: 'Our model', h: 'Acquire, federate, re-rate',
      p: 'Behind both sides sits one model: three steps that turn a strong specialist company into a larger, more valuable one.',
      btn: 'See what we look for',
      steps: [
        ['Acquire', 'We buy profitable, domain-focused AI and software companies in energy.', ['Profitable', 'Domain-focused', 'Right-sized'], 'acquire'],
        ['Federate', 'Each company joins the group and keeps its own identity: its leaders, its clients and its IP. Inside the group, all of them sell through one enterprise sales team, with shared governance, partners and new markets.', ['Own identity', 'One sales team', 'Shared governance'], 'connect'],
        ['Re-rate', 'Each company shifts its work toward high-complexity AI services, delivered as software, with AI built into every solution.', ['High-complexity AI', 'Delivered as software', 'Higher value'], 'grow']] },
    sides: { k: 'Who we work with', h: 'How we close the gap',
      tabs: [
        { id: 'f', k: 'For founders', sub: 'Specialist energy AI companies',
          who: 'You lead a profitable, domain-focused company in energy: AI models, software or systems built on deep knowledge of how energy operations run. Your clients trust your team with work that general firms cannot do.',
          gap: 'Large energy clients buy through big tenders and want partners with scale. New AI products need investment, and a global sales team takes years to build. On your own, growth is slow.',
          brings: [['Sell more', 'One global sales team and technology partners take you to large energy clients and bigger tenders.'],
            ['Sell new', 'Investment in new AI products built on your domain knowledge.'],
            ['Deliver for less', 'AI in how the work gets done lowers the cost of every project.']],
          note: 'Your leaders, your clients and your IP stay yours.',
          start: 'It starts with a confidential conversation with our corporate development team.', cta: ['Start a confidential conversation', '/contact/founders'] },
        { id: 'e', k: 'For energy companies', sub: 'Operators, majors, utilities and GCCs',
          who: 'You run energy operations, or the technology behind them: oil and gas operators, drilling contractors, refining and downstream, renewables and utilities, energy majors and their global capability centers.',
          gap: 'The AI work that matters most is complex and needs people who know the domain. Large IT firms are slow to show value, and the specialists who know the work are small and hard to find.',
          brings: [['Specialists', 'Teams who already know your operations and your data.'],
            ['One contact', 'One conversation reaches every company in the group.'],
            ['Scale', 'Companies combine their teams for larger projects, with the group behind them.']],
          start: 'Tell us the problem. We bring in the company best placed to solve it, or several together.', cta: ['Bring us a problem', '/contact'] }] },
    principles: { k: 'How we invest', h: 'What we look for', p: 'Every company is scored on the same four things before it joins.', items: [
      ['Profitability', 'A business that already earns well from paying clients.'],
      ['Domain strength', 'Deep knowledge of an energy domain, shown in products and work that clients rely on.'],
      ['Delivery capability', 'A team with a record of delivering complex work for energy companies.'],
      ['Strategic fit', 'Clients, markets and products that add to what the other companies in the group do.']] },
    proof: { k: 'The group today', h: 'ScaleIQ in numbers',
      nums: [['715', 'Global energy experts'], ['250', 'Years of cumulative energy tech and leadership experience'], ['378', 'Projects delivered'], ['171', 'Customers in energy and associated companies']] },
    lead: { h: 'Led by people from the energy industry',
      p: 'Our leadership team has spent decades in energy and energy technology.',
      cta: ['Meet our leadership', '/about/leadership'], cta2: ["Read the founder's note", '/about/founders-note'] },
    close: { h: 'Start with a conversation',
      p: 'Founders thinking about what comes next and energy companies with a problem to solve both start in the same place.',
      btns: [['For founders: talk to us about joining', '/contact/founders'], ['For energy companies: tell us what you need', '/contact']] }
  };

  /* ---------- People & Culture (rewritten Dec 2026; rationale in docs/content/pages/people-culture.md) ----------
     Spine: ScaleIQ's senior team backs and connects; the specialists inside the companies do the work. */
  set(C.leadership, { why: 'He founded ScaleIQ to bring specialist energy AI companies together, so they grow faster and energy companies can find them.', intro: 'ScaleIQ is led by people who have spent their careers in energy and energy technology. They bring that experience to every company in the group.' });
  P.leadership.approach_h = 'How ScaleIQ is led';
  P.leadership.approach = [
    { t: 'Built on energy experience', d: "ScaleIQ's leaders have spent their careers in energy and energy technology. That experience guides which companies we back and how we help them grow." },
    { t: 'One leader for each lever', d: 'Business, solutions, new markets and corporate development each have a leader. Together they cover what a company needs to grow inside the group.' },
    { t: 'Working beside company leaders', d: "We work alongside each company's own leaders. They run their company, and ScaleIQ brings capital, reach and operating support." }];

  set(C.culture, { k: 'Our Culture', h: 'How we work across the group',
    p: ['ScaleIQ is a group of specialist energy technology companies. Each one keeps its own team and its own way of working.',
      'What we share is a small set of habits. They come from working in energy, where mistakes are expensive and downtime is not an option.'],
    items: [{ n: '01', t: 'Decisions close to the work', d: 'Each company runs itself. Its leaders make the calls for their clients, and ScaleIQ backs them.' },
      { n: '02', t: 'Depth in one domain', d: 'Every company in the group is a specialist. We hire and grow people who want to know one part of energy in depth.' },
      { n: '03', t: 'Sharing what works', d: 'Companies in the group learn from each other and work together. We call this the ScaleIQ universe: independent companies, connected.' }],
    close_h: 'Work with specialists in energy',
    close_p: 'Open roles at ScaleIQ and at companies in the group are posted on our careers page.' });

  /* Join Us: one careers page for the whole group. Roles are not split into "ScaleIQ" and "ScaleIQ companies";
     visitors pick their field and see the work, the open roles (none yet) and a way to introduce themselves. */
  set(C.join, { h: 'Careers across the ScaleIQ group',
    p: 'Join specialists who turn deep energy knowledge into AI and software that energy companies run on. Open roles across the group are posted here as they open.',
    how_k: 'Our culture', how_h: 'How we work across the group',
    how_p: 'ScaleIQ is a group of specialist energy technology companies. Here is what that means for the people in it.',
    how: [
      { t: 'Each company keeps its own way', d: 'Every company in the group keeps its own leaders, its own team and its own way of working. ScaleIQ backs it.' },
      { t: 'Specialists in one part of energy', d: 'Every company is a specialist. You work with people who know one part of energy in depth.' },
      { t: 'Companies work together', d: 'Companies in the group bring each other in on larger projects. We call this the ScaleIQ universe: independent companies, connected.' }],
    find_k: 'Open roles', find_h: 'Find where you fit',
    find_p: 'Pick your field to see the work we do across the group and the roles open right now.',
    areas: [
      { t: 'Energy operations', h: 'Turn field knowledge into working software', p: 'You know how drilling, production, maintenance or the grid really run. In the group, that knowledge shapes the AI and software energy companies use.', b: ['Shape products with the people who build them.', 'Work with operators, contractors and utilities.', 'Bring field sense to data and AI work.'] },
      { t: 'Software and product', h: 'Build products energy teams use every day', p: 'Field data systems, planning tools and platforms that run inside energy operations.', b: ['Own real production systems.', 'Work close to the people who use them.', 'Build for sites where downtime is not an option.'] },
      { t: 'Data and AI', h: 'Put AI to work on real operational data', p: 'Forecasting, optimization, maintenance and safety models, built on data from real energy assets.', b: ['Work with live operational data.', 'Take models from pilot to production.', 'Learn the domain from the specialists around you.'] },
      { t: 'Projects and clients', h: 'Lead work with energy companies', p: 'Scope, plan and deliver projects with energy companies, from the first conversation to rollout in the field.', b: ['Own client relationships.', 'Bring in other companies in the group on larger projects.', 'See the result in the field.'] },
      { t: 'Corporate development', h: 'Find and grow specialist companies', p: 'Find and assess specialist energy technology companies, open new markets and help the companies in the group grow.', b: ['Assess companies and the founders behind them.', 'Open new markets and new clients.', 'Support companies as they grow.'] }],
    none_h: 'No open roles in this field right now.',
    none_p: "New roles are posted here first. Send us your profile and we'll keep it in mind for future roles.",
    none_cta: 'Send us your profile',
    any_h: "Don't see your field?",
    any_p: 'Write to us anyway. Tell us what you know and what you want to work on.',
    any_cta: 'Introduce yourself',
    every_k: 'Across the group', every_h: 'What every role offers',
    every: ['Work in energy, alongside people who know it well.',
      'Direct access to senior leaders with decades in the industry.',
      'Work on real projects for energy companies across the world.'] });

  /* ---------- Portfolio ---------- */
  /* Our Companies page: wording as on scaleiqglobal.ogesone.com/portfolio/our-companies (kept from content.js / pages.js) */
  /* Impact & Growth: page copy v4 (project doc "ScaleIQ-Impact-Growth-Copy.md"), told from the portfolio's point of view.
     Approved figures only (GLOBAL §5). */
  set(C.impact, {
    tag: 'Portfolio · Impact & Growth',
    h: 'How companies grow inside ScaleIQ, and the impact they deliver.',
    p: 'Every company in the ScaleIQ portfolio keeps its name and its leadership, and gains a platform built to help it grow. This page shows what that looks like.',
    stats_l: 'Across the ScaleIQ portfolio',
    stats_h: 'The platform every company joins.',
    stats: [[715, '+', 'Global energy experts'], [250, '+', 'Years of cumulative experience'], [378, '+', 'Projects delivered'], [171, '+', 'Customers served']],
    co_l: 'Portfolio growth',
    co_h: 'What changes for a company after it joins',
    co_p: "This is what changes when a company joins the portfolio. It isn't a promise; it's support that is already in place.",
    ba: [
      ['Capital', 'Growth funded from your own cash flow, or by giving up equity and control to outside investors.', 'Permanent capital behind you, with your name, your leadership and your decisions still yours.'],
      ['Infrastructure', 'Data platforms, AI tooling and back-office systems built alone, from zero.', 'Shared infrastructure already built and running across the group, ready to build on.'],
      ['Market reach', 'Business development is whatever your own team can generate.', "Group-wide business development opens doors a single company usually can't reach alone."],
      ['Talent', 'Hiring limited to whoever is willing to relocate.', 'Engineering strength sourced wherever it actually is.'],
      ['Know-how', "You're the first company to face the scaling problem in front of you.", "A network of peer founders and teams who've already solved it."],
      ['Delivery', 'Every process and standard written from scratch.', 'A delivery standard already proven across the group becomes your starting point.']],
    keep_h: "What doesn't change",
    keep_p: 'You keep your brand, your leadership and the technical culture your team already built. Your company keeps hiring and keeps operating under its own leadership. What changes is what your team no longer has to build alone.',
    st_l: 'From joining to scaling',
    st_h: 'Three stages of growth inside the portfolio.',
    stages: [
      ['Join', 'Permanent capital comes in. Your name, your leadership and your team stay exactly as they are.'],
      ['Plug in', "Your team builds on the group's shared infrastructure, works with an engineering bench that already knows energy workflows, and draws on upstream, midstream and downstream expertise from across the group."],
      ['Scale', 'Group-wide business development, a peer network of founders, and the runway to invest in product, people and market expansion, without chasing the next funding round.']],
    comp_l: 'Growth that compounds',
    comp_h: 'Every company that joins makes the portfolio stronger.',
    comp_p: 'Every company that joins adds to the platform, the network and the standards the next company starts with.',
    comp_cycle: ['Company joins', 'Platform', 'Network', 'Standards'],
    comp: ['Shared infrastructure gets more capable with every company that builds on it.', 'The peer network gets more useful as it grows: more scaling problems already solved, more patterns already recognized.', "Business development relationships grow with the group's track record, not with one company's sales effort alone.", 'Engineering standards get sharper with every project delivered, and every new company inherits them.'],
    ind_l: 'Portfolio impact',
    ind_h: 'Results from real projects delivered by ScaleIQ companies.',
    ind_p: 'This is what the platform makes possible: portfolio companies solving real problems for energy operators, with results we can measure.',
    ind_src: 'Source: ScaleIQ case studies.',
    // ordered to match the six journey pictures: reservoir, rig, fleet, process unit, well site, innovation center
    results: [
      ['Reservoir & Subsurface', 'Subsurface models were rebuilt in a slow, manual process, disconnected from live field data.', [['6 weeks → 3 days', 'per modeling cycle'], ['95%', 'forecast accuracy']]],
      ['Drilling Optimization', 'Drilling decisions relied on high-volume data that only a few engineers knew how to read.', [['35%', 'less non-productive time'], ['20%', 'better rate of penetration'], ['$5M', 'annual savings']]],
      ['Fleet & Field Operations (HVMS)', 'Field coordination run on spreadsheets and reactive phone calls.', [['30%', 'lower cost per km'], ['35%', 'higher asset utilization']]],
      ['Upstream Command & Control', 'Field data scattered across separate systems, slowing every decision.', [['50+ fields', 'unified'], ['40%', 'faster decisions'], ['25%', 'less unplanned downtime']]],
      ['Completion String Design', 'Engineers checking tool configurations and compatibility by hand.', [['Up to 50%', 'less design time']]],
      ['Innovation Ecosystems (Udbhav)', 'Scattered AI enthusiasm with no route to real work.', [['918', 'employees'], ['394', 'teams'], ['591', 'problem statements'], ['20', 'AI prototypes']]]],
    // result cards (Hritika's project cards, 2 Dec 2026): title, Before line, figures, photo, photo description, card icon, figures icon
    res_cards: [
      ['Reservoir & Subsurface', 'Before: models rebuilt in a slow, manual process, disconnected from live field data.', '6 weeks → 3 days · 95% forecast accuracy', '01-reservoir-subsurface', 'Drilling site above a cut-through of rock layers and the reservoir, with a reservoir-model data card', 'layers', 'trend'],
      ['Drilling Optimization', 'Before: decisions relied on data only a few engineers knew how to read.', '35% less NPT · 20% better ROP · $5M saved a year', '02-drilling-optimization', 'Engineer with a tablet in front of a drilling rig, with a drilling-performance data card', 'drill', 'bars'],
      ['Fleet & Field Operations (HVMS)', 'Before: field coordination run on spreadsheets and reactive phone calls.', '30% lower cost per km · 35% higher utilization', '03-fleet-field-operations', 'Service trucks driving a desert field road, with a fleet-utilization data card', 'truck', 'sun'],
      ['Completion String Design', 'Before: engineers checking tool configurations and compatibility by hand.', 'Up to 50% less design time', '04-completion-string-design', 'Wellhead and completion string below ground, with a design-check data card', 'string', 'timer'],
      ['Upstream Command & Control', 'Before: field data scattered across separate systems, slowing every decision.', '50+ fields unified · 40% faster decisions', '05-upstream-command-control', 'Operator at a control-room desk overlooking a plant, with a fields-connected data card', 'screen', 'db'],
      ['Innovation Ecosystems (Udbhav)', 'Before: scattered AI enthusiasm with no route to real work.', '918 employees · 591 problems · 20 AI prototypes', '06-innovation-ecosystems', 'Innovation lab with a robot arm and 3D printer, with an Udbhav results data card', 'bulb', 'people']],
    pf_h: 'Built to hold more than one company.',
    pf: [
      { k: 'oges', t: 'Oges — our first portfolio company', d: 'Digital products for oil and gas operations: OgesOne, WIPA, HVMS and Udbhav.', l: 'Visit Oges', href: 'https://oges.co', img: 'img/portfolio/oges-visual.jpg', alt: 'Oges logo over a refinery at dusk' },
      { k: 'open', t: 'Your company could be next', d: 'ScaleIQ has room for the companies that join next.', l: 'See what we look for', href: '#/contact/founders' }],
    cta_h: 'Curious what this looks like for your company?',
    cta_p: 'Start with a conversation about where your company is today.' });
  const en = [['Engineering and product team', 'Engineers who already know energy workflows.'], ['Group-wide business development', 'Deals and client relationships shared across the portfolio.'], ['Peer company network', 'Founders and teams who have already solved your scaling problem.'], ['Shared domain expertise', 'Upstream, midstream and downstream knowledge across the group.'], ['Access to global talent', 'Engineers hired wherever they are, without relocating.'], ['A proven delivery standard', 'The discipline built running Oges is where every new company starts.']];
  C.impact.enablers.forEach((e, i) => set(e, { t: en[i][0], d: en[i][1] }));
  P.compound_short = ['Shared infrastructure', 'Peer network', 'Business development', 'Engineering standards'];

  /* ---------- Our Work ---------- */
  // Whom We Serve and Our Services index pages use the reference copy (scaleiqglobal.ogesone.com/our-work) unchanged.

  /* detail pages: shorter intros, plain headings */
  const sv = {
    'oil-gas': [['Digital and AI solutions for', 'oil and gas, across', 'the full value chain'], ['We work with oil and gas companies across upstream, midstream, downstream and retail.', 'We solve digital and AI problems that cross operational, engineering and organizational boundaries. Our work connects domain expertise with engineering, data and AI to deliver lasting results.'], 'How we support oil and gas companies'],
    gccs: [['Setting up and running', 'energy capability', 'centers in India'], ['We help global energy companies design, launch and run Global Capability Centers (GCCs) in India.', 'We build strong delivery foundations, domain-led engineering and digital teams, and close links with global operations. The GCC works as part of the company, not a separate unit.'], 'Why energy companies choose ScaleIQ for GCCs'],
    energy: [['Connecting the businesses of', 'diversified energy companies'], ['We work with large energy companies that run conventional fuels, new energy systems and new business models.', 'We put legacy and new assets on one enterprise data foundation, so digital and AI work holds together across the whole business.'], 'How we support energy companies'],
    renewables: [['Digital foundations for', 'renewables and utilities'], ['We work with renewable operators and utilities that manage generation fleets, grid networks and customer operations.', 'We connect generation, grid and customer systems on one digital foundation. It supports scale and reliability while meeting regulatory and transition needs.'], 'How we support renewables and utilities'],
    'energy-isvs': [['Product engineering', 'and energy expertise', 'for energy ISVs'], ['We work with independent software vendors (ISVs) that build products for energy and other asset-heavy industries.', 'We add energy domain knowledge to strong product engineering. We help ISVs connect to legacy systems and live operations, so products deploy at scale.'], 'How we support energy ISVs'],
    'oil-service': [['Digital solutions for', 'oil service companies'], ['We work with oil service companies that deliver engineering, field and technical services.', 'We build digital tools that improve service delivery and efficiency. They help providers run many projects for many clients without losing reliability or safety.'], 'How we support oil service companies'] };
  Object.keys(sv).forEach(k => { const x = C.serve[k]; if (!x) return; x.title = sv[k][0]; x.intro = sv[k][1]; x.ctitle = sv[k][2]; x.btitle = 'Where we help'; });
  // Service pages carry the full copy from scaleiqglobal.com (content.js). Only the search descriptions are shortened here.
  const sc = {
    'application-development-management': 'Energy applications run daily operations and cannot fail. They must work with legacy OT and IT systems and specialized field workflows.',
    'ai-enablement': 'AI only pays off when models run in production, are trusted, and are tied to clear KPIs. Many energy companies stall at the pilot stage because their data is scattered and every decision must be traceable.',
    'staff-augmentation': 'Energy technology programs run on tight timelines, and specialist skills are hard to hire quickly.',
    'product-eng': 'Energy technology products must keep improving while staying reliable across very different deployments.',
    'professional-services': 'Energy software rarely works out of the box. It must connect to legacy OT, enterprise IT and specialized workflows.',
    'technical-consulting': 'In oil and gas, a small system change can affect production, safety and continuity.' };
  C.services['staff-augmentation'].ctitle = 'How We Deliver Staff Augmentation';   // the live heading belongs to the AI page
  const pd = {
    ogesone: 'OgesOne is a technical ERP for upstream oil and gas. It brings Digital Oilfield operations, oilfield services and logistics into one system, so field activity and resource movement stay in sync in real time.',
    wipa: 'WIPA is a set of digital applications for well services in upstream companies. Teams plan, run and report well interventions in one place, which improves coordination, cuts errors and supports safer decisions.',
    hvms: 'HVMS is a fleet and logistics system for energy companies. It provides real-time tracking, automated scheduling and compliance across sites, which lowers risk and operating costs.',
    udbhav: 'Udbhav is our AI innovation program for energy companies. Teams explore and test AI on real operational problems in a structured way, and build practical AI skills.' };
  Object.keys(pd).forEach(k => { if (C.products[k]) C.products[k].desc = pd[k]; });

  /* ---------- Contact: the four contact pages take their copy from data/contact.js (SXCT) ---------- */

  /* ---------- page titles and search descriptions (Google: unique, descriptive, brand at the end) ---------- */
  window.SXMETA = {
    '/': ['ScaleIQ | Acquiring and Scaling AI Companies for Energy', 'ScaleIQ acquires and scales specialist AI companies for the energy industry, and gives energy companies one place to find them.'],
    '/about/overview': ['About ScaleIQ | Acquiring and Scaling AI Companies for Energy', 'ScaleIQ acquires and scales domain-led AI and software companies for the energy industry, helping each one sell more, sell new and deliver for less.'],
    '/about/leadership': ['Leadership Team | ScaleIQ', 'Meet the ScaleIQ leadership team, led by founder and CEO Rajeev Sonthalia, and read why he started ScaleIQ.'],
    '/about/culture': ['Join Us: Careers Across the ScaleIQ Group | ScaleIQ', 'How ScaleIQ and its specialist energy technology companies work: decisions close to the work, depth in one domain, and sharing what works.'],
    '/about/join-us': ['Careers Across the ScaleIQ Group | ScaleIQ', 'Open roles at ScaleIQ and at the specialist energy technology companies in its group, posted as they open.'],
    '/about/founders-note': ["Founder's Note from Rajeev Sonthalia | ScaleIQ", 'Why ScaleIQ exists, in the words of founder and CEO Rajeev Sonthalia, after three decades in the energy industry.'],
    '/about/companies': ['Our Companies | ScaleIQ', 'Oges, the first ScaleIQ portfolio company, and its products OgesOne, WIPA, HVMS and Udbhav for oil and gas operations.'],
    '/about/impact': ['Impact and Growth | ScaleIQ', 'How specialist energy technology companies grow with ScaleIQ: market access, AI-led products and scalable delivery, under their own brand.'],
    '/serve': ['Industries We Serve in Energy | ScaleIQ', 'ScaleIQ serves oil and gas companies, GCCs, energy companies, renewables and utilities, energy ISVs and oil service companies.'],
    '/services': ['Engineering, AI and Consulting Services for Energy | ScaleIQ', 'Application development, AI enablement, staff augmentation, product engineering, professional services and technical consulting for energy.'],
    '/products': ['Products for Oil and Gas Operations | ScaleIQ', 'OgesOne, WIPA, HVMS and Udbhav: software for upstream operations, well intervention, fleet management and AI innovation.'],
    '/resources/case-studies': ['Energy Case Studies | ScaleIQ', 'Case studies from live energy operations: drilling, reservoir modeling, safety, well intervention, fleet and innovation.'],
    '/resources/blogs': ['Energy Technology Blog | ScaleIQ', 'Articles on digital transformation, AI and engineering in the energy industry.'],
    '/contact': ['Contact ScaleIQ | Bring Us an Energy Problem', 'Send ScaleIQ a brief about a problem in the reservoir, the well, the plant or the grid, or find the right person for investor, founder and partnership inquiries.'],
    '/contact/investors': ['For Investors: Request the Investor Deck | ScaleIQ', 'Why ScaleIQ acquires and scales domain-driven AI companies for energy: the market, the model, the proof from Oges, and how to request the investor deck.'],
    '/contact/partners': ['For Partners: Technology, AI and Market Partnerships | ScaleIQ', 'Partner with ScaleIQ once and reach every specialist energy AI company in the group and the energy clients they serve.'],
    '/contact/founders': ['For Founders: Join the ScaleIQ Group | ScaleIQ', 'What stays yours and what ScaleIQ adds if your energy AI or software company joins the group. Check your fit and start a confidential conversation.']
  };
  Object.keys(C.serve).forEach(k => { window.SXMETA['/serve/' + k] = [C.serve[k].name + ': Digital and AI Solutions | ScaleIQ', C.serve[k].intro[0]]; });
  Object.keys(C.services).forEach(k => { window.SXMETA['/services/' + k] = [C.services[k].name + ' for Energy | ScaleIQ', sc[k]]; });
  Object.keys(C.products).forEach(k => { window.SXMETA['/products/' + k] = [C.products[k].name + ' | ScaleIQ', C.products[k].desc]; });
})(window.CONTENT, window.SXPG);
