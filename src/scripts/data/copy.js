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
    hero: { k: 'About ScaleIQ', h: 'Specialist AI companies for energy, in one group',
      p: 'ScaleIQ acquires AI and software companies built for the energy industry and helps them grow. Energy companies gain direct access to specialists in their field.' },
    why: { k: 'Why ScaleIQ', h: 'Why ScaleIQ exists',
      sides: [
        ['Energy companies', 'Energy companies now use AI in their daily operations. For it to work well, the people who build it must understand how those operations run.', 'img/about/energy-company.svg', 'An energy site with tanks, process columns and a control building'],
        ['Specialist companies', 'Specialist companies understand these operations well, but many energy companies do not know they exist. Even when the fit is right, winning a large project is difficult without the scale to support it.', 'img/about/specialist-companies.svg', 'Four separate specialist companies, each on its own site']],
      close: ['ScaleIQ', 'closes that gap', ', for both sides.'] },
    model: { k: 'Our model', h: 'Acquire, federate, re-rate',
      p: 'For energy companies, each new company in the group adds another specialist to call on.',
      btn: 'See what we look for',
      steps: [
        ['Acquire', 'ScaleIQ acquires companies with a proven business and clear room to grow.', ['Profitable', 'Domain-focused', 'Right-sized'], 'acquire'],
        ['Federate', 'Each company keeps its own identity and reaches larger clients through a shared sales team.', ['Own identity', 'One sales team', 'Shared governance'], 'connect'],
        ['Re-rate', 'With investment and wider reach, each company takes on more complex, higher-value AI work.', ['High-complexity AI', 'Delivered as software', 'Higher value'], 'grow']] },
    sides: { k: 'Who we work with', h: 'How we close the gap',
      tabs: [
        { id: 'e', k: 'For energy companies', sub: 'Energy teams with complex problems',
          who: 'Companies that run energy operations, or the technology behind them: oil and gas operators, refining and downstream, renewables and utilities, energy majors and their global capability centers.',
          gap: 'Large IT firms can take a long time to show results. Working with several specialists means managing separate teams and contracts.',
          brings: [['Specialists', 'Teams that have delivered similar projects for other energy companies.'],
            ['One contact', 'One point of contact for every company in the group.'],
            ['Scale', 'Companies combine their teams for larger projects, with the group behind them.']],
          start: 'Tell us the problem. We bring in the company best placed to solve it, or several together.', cta: ['Bring us a problem', '/contact'] },
        { id: 'f', k: 'For founders', sub: 'Specialist energy AI companies',
          who: 'Founders of AI and software companies that serve the energy industry.',
          gap: 'Building a global sales team takes years and a large investment.',
          brings: [['Sell more', 'One sales team reaches larger clients and tenders.'],
            ['Sell new', 'Investment in new AI products.'],
            ['Deliver for less', 'AI lowers the cost of each project.']],
          start: 'The leaders, the clients and the IP stay with the company.', cta: ['Start a confidential conversation', '/contact/founders'] }] },
    principles: { k: 'How we invest', h: 'What we look for', items: [
      ['Profitable', 'A profitable business with an established client base.'],
      ['Domain strength', 'Deep expertise in one part of the energy industry.'],
      ['Delivery', 'A record of delivering complex projects for energy companies.'],
      ['Fit', 'A strong addition to what the group already offers.']] },
    proof: { k: 'The group today', h: 'ScaleIQ in numbers',
      nums: [['250', 'Years of cumulative energy tech and leadership experience'], ['378', 'Projects delivered'], ['171', 'Customers in energy and associated companies']] },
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
    { t: 'Working beside company leaders', d: "We work alongside each company's own leaders. They run their company, and ScaleIQ brings sales, investment and shared services." }];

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
      { t: 'Companies work together', d: 'Companies in the group bring each other in on larger projects. We call this the ScaleIQ universe: specialist companies, connected as one group.' }],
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
      ['Innovation Ecosystems (AI-Dynamis)', 'Scattered AI enthusiasm with no route to real work.', [['918', 'employees'], ['394', 'teams'], ['591', 'problem statements'], ['20', 'AI prototypes']]]],
    // result cards (Hritika's project cards, 2 Dec 2026): title, Before line, figures, photo, photo description, card icon, figures icon
    res_cards: [
      ['Reservoir & Subsurface', 'Before: models rebuilt in a slow, manual process, disconnected from live field data.', '6 weeks → 3 days · 95% forecast accuracy', '01-reservoir-subsurface', 'Drilling site above a cut-through of rock layers and the reservoir, with a reservoir-model data card', 'layers', 'trend'],
      ['Drilling Optimization', 'Before: decisions relied on data only a few engineers knew how to read.', '35% less NPT · 20% better ROP · $5M saved a year', '02-drilling-optimization', 'Engineer with a tablet in front of a drilling rig, with a drilling-performance data card', 'drill', 'bars'],
      ['Fleet & Field Operations (HVMS)', 'Before: field coordination run on spreadsheets and reactive phone calls.', '30% lower cost per km · 35% higher utilization', '03-fleet-field-operations', 'Service trucks driving a desert field road, with a fleet-utilization data card', 'truck', 'sun'],
      ['Completion String Design', 'Before: engineers checking tool configurations and compatibility by hand.', 'Up to 50% less design time', '04-completion-string-design', 'Wellhead and completion string below ground, with a design-check data card', 'string', 'timer'],
      ['Upstream Command & Control', 'Before: field data scattered across separate systems, slowing every decision.', '50+ fields unified · 40% faster decisions', '05-upstream-command-control', 'Operator at a control-room desk overlooking a plant, with a fields-connected data card', 'screen', 'db'],
      ['Innovation Ecosystems (AI-Dynamis)', 'Before: scattered AI enthusiasm with no route to real work.', '918 employees · 591 problems · 20 AI prototypes', '06-innovation-ecosystems', 'Innovation lab with a robot arm and 3D printer, with an AI-Dynamis results data card', 'bulb', 'people']],
    pf_h: 'Built to hold more than one company.',
    pf: [
      { k: 'oges', t: 'Oges — our first portfolio company', d: 'Digital products for oil and gas operations: OgesOne, WIPA, HVMS and AI-Dynamis.', l: 'Visit Oges', href: 'https://oges.co', img: 'img/portfolio/oges-visual.jpg', alt: 'Oges logo over a refinery at dusk' },
      { k: 'open', t: 'Your company could be next', d: 'ScaleIQ has room for the companies that join next.', l: 'See what we look for', href: '#/contact/founders' }],
    cta_h: 'Curious what this looks like for your company?',
    cta_p: 'Start with a conversation about where your company is today.' });
  const en = [['Engineering and product team', 'Engineers who already know energy workflows.'], ['Group-wide business development', 'Deals and client relationships shared across the portfolio.'], ['Peer company network', 'Founders and teams who have already solved your scaling problem.'], ['Shared domain expertise', 'Upstream, midstream and downstream knowledge across the group.'], ['Access to global talent', 'Engineers hired wherever they are, without relocating.'], ['A proven delivery standard', 'The discipline built running Oges is where every new company starts.']];
  C.impact.enablers.forEach((e, i) => set(e, { t: en[i][0], d: en[i][1] }));
  P.compound_short = ['Shared infrastructure', 'Peer network', 'Business development', 'Engineering standards'];

  /* ---------- Our Work (content pass, 4 Dec 2026) ----------
     Reader on all 14 pages: a possible client from that industry, or someone who needs that service.
     Each page answers, in order: is this for me, have they done it, what exactly can they do, what next.
     Voice: "we" is the ScaleIQ group; the building and delivering is done by our companies (never "ScaleIQ builds").
     Proof comes only from real case studies (Oges, a ScaleIQ company) and the approved group figures.
     Reasons per section: docs/content/pages/our-work.md */
  const tabD = (x, arr) => arr.forEach((d, i) => { if (x.tabs && x.tabs[i] && d) x.tabs[i].d = d; });
  const cards = (x, arr) => arr.forEach((c, i) => { if (x.cards[i]) set(x.cards[i], { t: c[0], d: c[1], short: c[1] }); });

  /* index pages */
  set(C.serve_index, {
    h: "We already speak your industry's language.",
    p: 'ScaleIQ companies have spent over a decade building software for energy operations, with 378+ projects delivered for 171+ customers across the group. Find your part of the industry below and see what we have done there.',
    proof_h: 'Work we have already delivered' });
  set(C.services_index, {
    h: 'From one specialist to a full AI program.',
    p: 'Hire a specialist, build an application, take an AI model into production or plan a major system change. ScaleIQ companies provide all six services, for energy only.',
    metrics: [['6 weeks → 3 days', 'Reservoir modeling cycle, after AI automation'], ['50+ fields', 'Brought into one real-time view for an upstream operator'], ['35%', 'Less non-productive time in drilling, from predictive analytics']] });
  P.services_close = 'These results come from Oges, a ScaleIQ company. Tell us what you need, and we will bring in the company in our group that has done it before.';
  const sd = {
    'oil-gas': 'Our companies build software that drilling, production, pipeline and refinery teams use every day, from the reservoir to the retail pump.',
    gccs: 'We help global energy companies set up capability centers in India and staff them with people who already know energy work.',
    energy: 'For energy groups running oil, gas, power and new energy side by side, we connect the data so leaders can run the business as one.',
    renewables: 'For renewable operators and utilities, we connect generation, grid and customer systems so every team works from the same data.',
    'energy-isvs': 'For software companies selling into energy, we bring the field knowledge that gets a product deployed and trusted at real sites.',
    'oil-service': 'For oil service companies, we bring crews, fleets and jobs into one system, so work is planned, tracked and reported in one place.' };
  Object.keys(sd).forEach(k => { if (P.serve[k]) P.serve[k].d = sd[k]; });
  const vd = {
    'application-development-management': ['Energy operations depend on applications that run around the clock. Our companies build new ones, modernize existing ones and connect them to OT and IT systems.', ['New applications and modernization', 'Field mobility, integration and APIs', '24×7 run engineering']],
    'ai-enablement': ['Our companies take AI from pilot to production, tie each model to a clear KPI and keep it accurate after go-live.', ['From pilot to production', 'Each model tied to a KPI', 'Monitoring and retraining after go-live']],
    'staff-augmentation': ['Our specialists already know energy systems and work inside the client\'s team from the start.', ['Engineers, data and AI specialists', 'Oil and gas domain and process experts', 'Short-term, long-term or mixed teams']],
    'product-eng': 'For software companies building energy products, our teams add engineering capacity and field knowledge, so new features reach customers smoothly.',
    'professional-services': ['For software companies whose product must fit each client site: our teams implement, integrate and extend it, so customers go live sooner.', ['Implementation and rollout', 'Integration with SCADA, ERP and EAM', 'Data migration and product extensions']],
    'technical-consulting': ['Our consultants plan architecture, integration and modernization in phases, so production continues while systems improve.', ['Architecture and integration strategy', 'Phased modernization roadmaps', 'Resilience and cyber risk reviews']] };
  vd['product-eng'] = [vd['product-eng'], ['Architecture, modules and prototypes', 'Data and AI features in the product', 'Modernization and testing']];
  Object.keys(vd).forEach(k => { if (P.services[k]) set(P.services[k], { d: vd[k][0], b: vd[k][1] }); });
  set(P.serve_why, {
    h: 'Why teams choose to work with ScaleIQ',
    lead: '',   // no intro line: the three cards answer the heading
    cards: [
      ['Energy knowledge from day one', 'Our teams are dedicated to the energy industry. They bring first-hand knowledge of sites, crews and equipment, so discussions focus on the client\'s goals from the first meeting.'],
      ['Proven delivery at scale', 'Large projects succeed when the right people work together. With 715+ experts across our companies, clients get a complete team, from software engineers to energy specialists.'],
      ['Shaped around each client', 'Projects are planned around the people, systems and targets already in place, so new technology fits naturally into everyday work.']] });

  /* industry pages: [hero title lines, intro, support heading, support cards] */
  const sv = {
    'oil-gas': [['Software and AI for', 'oil and gas, from', 'reservoir to retail'],
      ['Our companies have built software for drilling, production, pipelines, refineries and fuel retail, and it runs in live operations today.', 'Bring us a clear problem, or only a sense that your data could do more. We will show you what we have already built for your part of the value chain.'],
      'What we bring to oil and gas',
      [['Built into operations', 'AI and software that run inside your existing workflows and systems, where your teams already work.'], ['Clean, connected data', 'Old and new systems connected, data quality fixed, and governance set to industry or company standards.'], ['AI with people in control', 'AI in work from exploration to retail, with engineering judgment and safety limits built in.']]],
    gccs: [['Build an energy', 'capability center', 'in India'],
      ['A Global Capability Center (GCC) gives an energy company its own engineering, data and digital team in India, close to a large pool of technical talent.', 'We plan the center, hire specialists with energy experience and connect it with the company\'s global operations.'],
      'Why energy companies choose ScaleIQ for GCCs',
      [['Trusted GCC partnerships', 'We work with established GCC consultants and global delivery partners to set up and scale centers in India.'], ['Energy domain knowledge', 'Hands-on experience in oil and gas, power, renewables and energy infrastructure, so the center starts with domain depth.'], ['Specialists ready to start', 'Digital, data, AI and enterprise systems specialists who can contribute from day one.']]],
    energy: [['Run a diversified', 'energy business', 'as one'],
      ['Large energy companies run oil and gas, power and new energy businesses side by side, each with its own systems and reports.', 'We put those assets on one data foundation, so leaders see the whole portfolio and each new business plugs in without starting again.'],
      'What we bring to energy companies',
      [['Built across business units', 'Software and AI that work across business units and asset types as your portfolio changes.'], ['Old and new systems, one set of rules', 'Legacy oil and gas systems connected to new energy platforms under one governance model.'], ['AI with oversight', 'Supervised AI for operations, planning, trading and sustainability, within regulatory limits.'], ['Delivered in phases', 'Work planned in stages around your operations, investment cycles and portfolio.']]],
    renewables: [['Generation, grid and', 'customers on', 'one set of data'],
      ['Renewable operators and utilities run generation fleets, grid networks and customer systems that were built at different times by different vendors.', 'We connect them, so you can forecast output, keep the grid stable and serve customers from the same data.'],
      'What we bring to renewables and utilities',
      [['Built into your systems', 'Software and AI that work with your operational, grid and customer systems.'], ['Clean, connected data', 'Old and new systems across generation, network and enterprise connected, with data quality fixed.'], ['AI for reliability', 'AI for maintenance, forecasting and network operations, within safety and regulatory limits.'], ['Delivered in phases', 'Work delivered in stages that respect reliability rules and long asset lifecycles.']]],
    'energy-isvs': [['Get your software', 'ready for real', 'energy sites'],
      ['Energy software works alongside established systems, safety rules and field conditions. Our companies help prepare it for each site.', 'Our companies build and run energy software of their own. We bring that knowledge to your product: testing, performance, integration and new features.'],
      'What we bring to energy ISVs',
      [['Field knowledge', 'We adapt and deploy your product with first-hand knowledge of how energy sites run.'], ['Integration on site', 'We make your product work alongside SCADA, historians, ERP and the other systems already on site.'], ['Rollout at scale', 'Support for rollout, localization and lifecycle across many clients and sites.'], ['Co-innovation', 'We develop new energy use cases with your product team, tested on real energy data.'], ['Standards and compliance', 'Guidance through energy standards, certifications and regulations.']]],
    'oil-service': [['Software for oil service', 'companies that run', 'many jobs at once'],
      ['Oil service companies run crews, fleets and equipment across many sites and many clients at the same time.', 'Our companies have built software for exactly this work, from fleet management that cut cost per kilometer by 30% to well intervention planning across multiple assets.'],
      'What we bring to oil service companies',
      [['Built for service delivery', 'Tools that strengthen service delivery and fit your systems and your clients\' systems.'], ['Data across boundaries', 'Field, engineering and enterprise systems connected to client platforms and standards.'], ['AI in field service', 'Analytics and AI in maintenance and field service, for efficiency and safety.'], ['Many projects, one standard', 'Software that works across projects and regions without interrupting live jobs.']]] };
  Object.keys(sv).forEach(k => { const x = C.serve[k]; if (!x) return; x.title = sv[k][0]; x.intro = sv[k][1]; x.ctitle = sv[k][2]; x.btitle = 'Where we help'; cards(x, sv[k][3]); });
  tabD(C.serve.gccs, [
    'A GCC succeeds when its role is clear from the beginning. We define what the center is responsible for, how it reports to headquarters and how it will grow.',
    'We build on the team\'s energy experience with training in the company\'s own methods, so it can take on complex engineering work alongside headquarters.',
    'Energy roles call for specialized skills. We find people with the right technical background, introduce them to the company\'s way of working and plan their long-term growth.',
    'We set up the technology the center needs to work securely, in line with the company\'s global standards.',
    'We guide the company through legal, tax and regulatory requirements in India and align them with its global reporting and audit needs.']);
  [['Purpose and scope of the center', 'Working model with global teams', 'Reporting, KPIs and decision rights', 'Growth plan for each phase'],
    ['Skills plan for each team', 'Knowledge transfer from headquarters', 'Shared delivery methods and quality standards'],
    ['Search for specialist energy roles', 'Structured onboarding', 'Career growth and retention plans'],
    ['Secure network and cloud setup', 'Tools for software teams and automation', 'Device and asset management', 'Cybersecurity aligned with global policy', 'Access controls for each team'],
    ['Legal entity setup', 'Tax and corporate filings', 'HR policies and local governance', 'Audit and board reporting']].forEach((b, i) => { C.serve.gccs.tabs[i].b = b; });
  // client quotes, word for word: do not edit
  C.serve.gccs.quotes = [
    ['ScaleIQ Oges supported us in scaling specialized teams within aggressive timelines. Their structured approach, responsiveness, and clarity on role requirements helped us build critical capabilities without impacting business continuity.', 'Senior HR Leader, Energy & Lubricants Company'],
    ['From requirement alignment to delivery, execution was handled with consistency and ownership. The team remained responsive even during high-pressure phases and evolving priorities.', 'Talent & Operations Leadership, Industrial Organization'],
    ['The team worked as an extension of our internal function rather than an external vendor. Their commitment, adaptability, and accountability made them a dependable partner during a key growth phase.', 'Senior Management, Energy Sector Company']];
  tabD(C.serve.energy, [
    'You have to keep legacy assets performing while new low-carbon businesses grow fast. We design the architecture and data rules that let both run on one foundation.',
    'Leaders need one view across assets, regions and business units, without forcing every unit to work the same way.',
    'Emissions reporting has to be complete and auditable across every asset you own. We bring ESG and emissions data into one place, ready for audit.']);
  tabD(C.serve.renewables, [
    'Solar, wind and hybrid sites are spread out, and their output changes by the hour. We bring them onto one platform for monitoring, forecasting and performance.',
    'Grid operators run real-time networks under strict reliability rules. We connect SCADA, DMS and OMS data so operators see the network as one.',
    'Billing, CRM and service systems hold regulated customer data. We connect them with operations, so new service models launch on reliable data.',
    'Long-life generation and grid assets face changing loads and weather. We use their data to predict failures and plan maintenance before an outage.']);
  tabD(C.serve['oil-service'], [
    'Crews work at remote sites for different clients, and every job depends on timely data. We connect field data to planning, logistics and client reporting.',
    'Engineering work must follow each client\'s standards and asset systems. We connect your engineering tools with project and document systems.',
    'Data on your own performance lets you sell clients more than crews and equipment. We build platforms that benchmark jobs and support new, tech-enabled services.']);

  /* service pages: [hero title lines, intro, approach heading, tab descriptions] */
  const vs = {
    'application-development-management': [['Applications that keep', 'energy operations running'],
      ['Energy companies run daily operations on applications that give field, plant and office teams the same real-time picture.', 'Our companies build new applications, modernize old ones and run them around the clock. Oges, a ScaleIQ company, built OgesOne, WIPA and HVMS for oil and gas operations.'],
      'How we work on enterprise applications',
      ['We automate manual workflows and reports inside the applications you already run, without changing their core architecture.',
        'We modernize aging outage, asset and billing systems in phases, so performance improves while operations keep running.',
        'We build applications that put operational and asset data in front of the people who plan, maintain and run the assets.',
        'We give field crews and inspectors mobile apps that send their work straight into enterprise systems, even from sites with poor connectivity.',
        'We connect OT and IT systems, so data moves securely between grid, plant, customer and corporate platforms.',
        'We keep live applications running 24×7, where downtime affects safety, customers and revenue. We monitor, find root causes and reduce incidents.',
        'We add AI to the applications your teams already use, to predict failures, forecast demand and support control room decisions.']],
    'ai-enablement': [['Taking energy AI', 'from pilot to production'],
      ['Connected data and traceable decisions help energy companies move AI from pilots into daily operations.', 'Our companies fix the data first, tie each model to a KPI and keep it accurate after go-live. Oges, a ScaleIQ company, cut one operator\'s reservoir modeling cycle from 6 weeks to 3 days, with 95% forecast accuracy.'],
      'How we take AI to production',
      ['AI is only as good as its data. We clean and connect sensor, historian and maintenance data, so models are built on complete information.',
        'We use AI on real-time sensor data to reduce unplanned downtime and raise throughput, inside the workflows your teams already run.',
        'We move maintenance from calendar-based to condition- and risk-based, predicting equipment failures before they stop production.',
        'We put AI into engineering workflows, so teams compare more options and decide faster. Engineers keep the final call.',
        'We use AI to summarize shift logs and reports and find procedures in seconds, so engineers spend their time on analysis.',
        'We use AI to spot risk patterns across sensor readings, maintenance records and incident logs, so teams act before an incident.',
        'We deploy, monitor and retrain models in production, so they stay accurate and governed for their whole life.']],
    'staff-augmentation': [['Energy specialists who', 'join your team fast'],
      ['Energy companies run digital programs on tight timelines, and specialist skills take months to hire.', 'We place engineers, data and AI specialists and domain experts who already know energy systems, so they contribute from the start. 715+ energy technology experts work across the group.'],
      'How we place specialists',
      ['Engineers who design, modernize, integrate and run enterprise and operational systems in oil and gas.',
        'Data, analytics and AI specialists who work alongside your domain and technology teams.',
        'Oil and gas operations and process experts who connect technology teams with the people on the front line.']],
    'product-eng': [['Product engineering', 'for energy software'],
      ['Energy software products must keep improving while staying reliable on very different customer sites.', 'Our companies build and run energy products of their own, so we engineer yours with the same field knowledge: architecture, data and AI features, modernization and testing.'],
      'How we work with product teams',
      [null,
        'We add data and AI features to your product\'s workflows, so your users get insights that improve their decisions.',
        null, null]],
    'professional-services': [['Deploying energy software', 'at real customer sites'],
      ['Energy software delivers the most value when it fits each customer\'s systems and workflows.', 'We extend your professional services team with specialists who know energy. They implement, integrate, migrate data and build extensions, so customers go live sooner.'],
      'How we work with ISV teams',
      ['We install and configure your product in each customer\'s environment and check it is ready before go-live.',
        'We tailor workflows, dashboards and business rules to each customer, while keeping the core product safe to upgrade.',
        'We connect your product to SCADA, historians, ERP, EAM and work management systems, replacing manual data transfers.',
        'We map, clean and load customer data into your product, so customers get value from their history from the first day.',
        'We build connectors, utilities and small applications around your product for site-specific needs.']],
    'technical-consulting': [['Changing critical systems', 'without risking production'],
      ['In oil and gas, production, safety and continuity depend on well-connected systems. Careful planning keeps each change smooth.', 'We assess your systems, find the single points of failure and plan each change in phases that keep production running.'],
      'How we approach technical consulting',
      ['We assess the systems behind production, processing and asset operations, and set a target architecture that can grow with you.',
        'We design how OT and enterprise IT exchange data securely, with common standards across sites.',
        'We plan the move off aging, high-risk platforms in phases, without disrupting critical operations.',
        'We advise on the data and industrial platforms behind analytics and AI, including build-or-buy decisions.',
        'We find bottlenecks and single points of failure, and design failover and recovery for critical systems.',
        'We assess cyber risk across OT and IT and set a remediation plan ordered by operational impact.']] };
  Object.keys(vs).forEach(k => { const x = C.services[k]; if (!x) return; x.title = vs[k][0]; x.intro = vs[k][1]; x.ctitle = vs[k][2]; tabD(x, vs[k][3]); });
  set(C.services['technical-consulting'].cards[4], { t: 'Clear roadmaps', d: 'Recommendations you can act on, in order of operational impact.' });
  // search descriptions: the first intro line of each service page
  const sc = {};
  Object.keys(vs).forEach(k => { sc[k] = vs[k][1][0]; });
  const pd = {
    ogesone: 'OgesOne is a technical ERP for upstream oil and gas. It brings Digital Oilfield operations, oilfield services and logistics into one system, so field activity and resource movement stay in sync in real time.',
    wipa: 'WIPA is a set of digital applications for well services in upstream companies. Teams plan, run and report well interventions in one place, which improves coordination, cuts errors and supports safer decisions.',
    hvms: 'HVMS is a fleet and logistics system for energy companies. It provides real-time tracking, automated scheduling and compliance across sites, which lowers risk and operating costs.',
    udbhav: 'AI-Dynamis is our AI innovation program for energy companies. Teams explore and test AI on real operational problems in a structured way, and build practical AI skills.' };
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
    '/about/companies': ['Our Companies | ScaleIQ', 'Oges, the first ScaleIQ portfolio company, and its products OgesOne, WIPA, HVMS and AI-Dynamis for oil and gas operations.'],
    '/about/impact': ['Impact and Growth | ScaleIQ', 'How specialist energy technology companies grow with ScaleIQ: market access, AI-led products and scalable delivery, under their own brand.'],
    '/serve': ['Industries We Serve in Energy | ScaleIQ', 'ScaleIQ serves oil and gas companies, GCCs, energy companies, renewables and utilities, energy ISVs and oil service companies.'],
    '/services': ['Engineering, AI and Consulting Services for Energy | ScaleIQ', 'Application development, AI enablement, staff augmentation, product engineering, professional services and technical consulting for energy.'],
    '/products': ['Products for Oil and Gas Operations | ScaleIQ', 'OgesOne, WIPA, HVMS and AI-Dynamis: software for upstream operations, well intervention, fleet management and AI innovation.'],
    '/resources/case-studies': ['Energy Case Studies | ScaleIQ', 'Case studies from live energy operations: drilling, reservoir modeling, safety, well intervention, fleet and innovation.'],
    '/resources/blogs': ['Energy Technology Blog | ScaleIQ', 'Articles on digital transformation, AI and engineering in the energy industry.'],
    '/contact': ['Contact ScaleIQ | Bring Us an Energy Problem', 'Send ScaleIQ a brief about a problem in the reservoir, the well, the plant or the grid, or find the right person for investor, founder and partnership inquiries.'],
    '/contact/investors': ['For Investors: Request the Investor Deck | ScaleIQ', 'Why ScaleIQ acquires and scales domain-driven AI companies for energy: the market, the model, the proof from Oges, and how to request the investor deck.'],
    '/contact/partners': ['For Partners: Technology, AI and Market Partnerships | ScaleIQ', 'Partner with ScaleIQ once and reach every specialist energy AI company in the group and the energy clients they serve.'],
    '/contact/founders': ['For Founders: Join the ScaleIQ Group | ScaleIQ', 'What stays with the company and what ScaleIQ adds if your energy AI or software company joins the group. Check your fit and start a confidential conversation.']
  };
  Object.keys(C.serve).forEach(k => { window.SXMETA['/serve/' + k] = [C.serve[k].name + ': Digital and AI Solutions | ScaleIQ', C.serve[k].intro[0]]; });
  Object.keys(C.services).forEach(k => { window.SXMETA['/services/' + k] = [C.services[k].name + ' for Energy | ScaleIQ', sc[k]]; });
  Object.keys(C.products).forEach(k => { window.SXMETA['/products/' + k] = [C.products[k].name + ' | ScaleIQ', C.products[k].desc]; });
})(window.CONTENT, window.SXPG);
