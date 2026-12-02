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
          start: 'It starts with a confidential conversation with our corporate development team.', cta: ['Start a confidential conversation', '/contact/portfolio-companies'] },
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
      btns: [['For founders: talk to us about joining', '/contact/portfolio-companies'], ['For energy companies: tell us what you need', '/contact']] }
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
  set(C.impact, {
    h: 'Impact and growth: what ScaleIQ changes for companies and for energy',
    p: 'This page covers two things: what changes for a company that joins ScaleIQ, and what that adds up to for the energy industry.',
    co_h: 'What changes for a company after it joins',
    co_p: 'The real shift in what a portfolio company has access to.',
    before: ['Growth paid for from your own cash, or by giving up equity and control.', 'Data platforms, AI tools and back-office systems built alone, from zero.', 'Business development limited to what your own team can do.', 'No one to learn from on the scaling problems ahead of you.'],
    after: ['Permanent capital, with your name, leaders and decisions still yours.', 'Shared infrastructure already running across the group.', 'Group-wide business development that reaches clients you could not reach alone.', 'Peer companies that have already solved the problem in front of you.'],
    ind_h: 'Projects delivered across six areas of energy operations',
    ind_p: 'Smaller and mid-sized energy companies have modernized with less support than other industries. This is the work that changes that.',
    port_h: 'Support every portfolio company gets',
    port_p: ['Capital is one part of joining ScaleIQ. The rest is a support system that is already running.', 'Each item below exists because a real company needed it.'],
    comp_h: 'What gets stronger the longer a company stays',
    comp: ['Shared infrastructure improves with every company that builds on it.', 'The peer network grows more useful as more scaling problems get solved.', "Business development grows with the group's track record.", 'Engineering standards improve with every project, and new companies inherit them.'],
    cta_h: 'See what joining ScaleIQ could mean for your company',
    cta_p: 'Everything on this page is already running today.' });
  const en = [['Engineering and product team', 'Engineers who already know energy workflows.'], ['Group-wide business development', 'Deals and client relationships shared across the portfolio.'], ['Peer company network', 'Founders and teams who have already solved your scaling problem.'], ['Shared domain expertise', 'Upstream, midstream and downstream knowledge across the group.'], ['Access to global talent', 'Engineers hired wherever they are, without relocating.'], ['A proven delivery standard', 'The discipline built running Oges is where every new company starts.']];
  C.impact.enablers.forEach((e, i) => set(e, { t: en[i][0], d: en[i][1] }));
  P.compound_short = ['Shared infrastructure', 'Peer network', 'Business development', 'Engineering standards'];

  /* ---------- Our Work ---------- */
  // Whom We Serve and Our Services index pages use the reference copy (scaleiqglobal.ogesone.com/our-work) unchanged.

  /* detail pages: shorter intros, plain headings */
  const sv = {
    'oil-gas': [['Digital and AI solutions for', 'oil and gas, across', 'the full value chain'], ['We work with oil and gas companies across upstream, midstream, downstream and retail.', 'We solve digital and AI problems that cross operational, engineering and organizational boundaries. Our work connects domain expertise with engineering, data and AI to deliver lasting results.'], 'How we support oil and gas companies'],
    gccs: [['Setting up and running', 'energy capability', 'centers in India'], ['We help global energy companies design, launch and run Global Capability Centers (GCCs) in India.', 'We build strong delivery foundations, domain-led engineering and digital teams, and close links with global operations. The GCC works as part of the company, not a separate unit.'], 'Why energy companies choose ScaleIQ for GCCs'],
    energy: [['Connecting the businesses', 'of diversified', 'energy companies'], ['We work with large energy companies that run conventional fuels, new energy systems and new business models.', 'We put legacy and new assets on one enterprise data foundation, so digital and AI work holds together across the whole business.'], 'How we support energy companies'],
    renewables: [['Digital foundations for', 'renewables and', 'utilities'], ['We work with renewable operators and utilities that manage generation fleets, grid networks and customer operations.', 'We connect generation, grid and customer systems on one digital foundation. It supports scale and reliability while meeting regulatory and transition needs.'], 'How we support renewables and utilities'],
    'energy-isvs': [['Product engineering', 'and energy expertise', 'for energy ISVs'], ['We work with independent software vendors (ISVs) that build products for energy and other asset-heavy industries.', 'We add energy domain knowledge to strong product engineering. We help ISVs connect to legacy systems and live operations, so products deploy at scale.'], 'How we support energy ISVs'],
    'oil-service': [['Digital solutions for', 'oil service', 'companies'], ['We work with oil service companies that deliver engineering, field and technical services.', 'We build digital tools that improve service delivery and efficiency. They help providers run many projects for many clients without losing reliability or safety.'], 'How we support oil service companies'] };
  Object.keys(sv).forEach(k => { const x = C.serve[k]; if (!x) return; x.title = sv[k][0]; x.intro = sv[k][1]; x.ctitle = sv[k][2]; x.btitle = 'Where we help'; });
  const sc = {
    'application-development-management': [['Enterprise applications', 'built for critical', 'energy operations'], ['Energy applications run daily operations and cannot fail. They must work with legacy OT and IT systems and specialized field workflows.', 'We build and modernize enterprise applications that stay reliable, secure and scalable as operational and regulatory needs change.'], 'How we build enterprise applications'],
    'ai-enablement': [['AI that delivers', 'measurable results', 'in energy'], ['AI only pays off when models run in production, are trusted, and are tied to clear KPIs. Many energy companies stall at the pilot stage because their data is scattered and every decision must be traceable.', 'We move AI from pilot to production. We connect scattered data, build auditability into each model and link outputs to measurable KPIs.'], 'How we deliver value through AI'],
    'staff-augmentation': [['Energy technology', 'specialists, ready', 'from day one'], ['Energy technology programs run on tight timelines, and specialist skills are hard to hire quickly.', 'We provide experienced specialists who know energy operations and join your team from day one. They support data migrations, platform rollouts and short-term specialist roles.'], 'How our specialists support your team'],
    'product-eng': [['Product engineering', 'for energy', 'technology products'], ['Energy technology products must keep improving while staying reliable across very different deployments.', 'We combine modern engineering with energy industry knowledge. We help ISVs modernize architecture, connect to enterprise systems and deploy across cloud and field infrastructure.'], 'How we deliver product engineering'],
    'professional-services': [['Deploying energy software', 'in complex IT', 'environments'], ['Energy software rarely works out of the box. It must connect to legacy OT, enterprise IT and specialized workflows.', 'Our specialists configure, customize and integrate products to fit real operations, so deployments are faster and clients see value sooner.'], 'How we deliver professional services'],
    'technical-consulting': [['Modernizing oil and gas', 'technology without', 'disrupting production'], ['In oil and gas, a small system change can affect production, safety and continuity.', 'We align modernization with real operational needs, so it improves field performance while keeping production systems running.'], 'How we approach technical consulting'] };
  Object.keys(sc).forEach(k => { const x = C.services[k]; if (!x) return; x.title = sc[k][0]; x.intro = sc[k][1]; x.ctitle = sc[k][2]; x.btitle = 'Typical use cases'; });
  const pd = {
    ogesone: 'OgesOne is a technical ERP for upstream oil and gas. It brings Digital Oilfield operations, oilfield services and logistics into one system, so field activity and resource movement stay in sync in real time.',
    wipa: 'WIPA is a set of digital applications for well services in upstream companies. Teams plan, run and report well interventions in one place, which improves coordination, cuts errors and supports safer decisions.',
    hvms: 'HVMS is a fleet and logistics system for energy companies. It provides real-time tracking, automated scheduling and compliance across sites, which lowers risk and operating costs.',
    udbhav: 'Udbhav is our AI innovation program for energy companies. Teams explore and test AI on real operational problems in a structured way, and build practical AI skills.' };
  Object.keys(pd).forEach(k => { if (C.products[k]) C.products[k].desc = pd[k]; });

  /* ---------- Contact ---------- */
  set(C.contact, { h: 'Contact ScaleIQ', p: 'Questions about ScaleIQ, our portfolio or our work? A real person reads every message.',
    sp_h: 'Find the right page for your enquiry', sp_p: 'Three common conversations have their own page.',
    form_h: 'Send us a message', form_p: 'We reply to most messages within one to two business days.' });
  set(C.investors, { h: 'For investors: backing energy technology with permanent capital',
    p: 'ScaleIQ is raising permanent capital to back and build energy-technology companies. This page is for investors evaluating that opportunity.',
    form_h: 'Request the investor deck', form_p: 'The deck is confidential and shared with verified investors only. Our team reviews every request.',
    note: 'Our team reviews each request before sending the deck.' });
  const ib = [['An underserved market', 'Energy is huge and mission-critical, but its software has been left to legacy vendors. Generalist investors rarely know the domain well enough to invest. That gap is the opportunity: a large market with real, recurring demand.'],
    ['Buy-and-build, focused on energy', 'We back founder-led energy-technology companies with strong products and real customers. We then grow them with permanent capital, shared infrastructure and group-wide business development.'],
    ['Traction you can check', 'Our first portfolio company, Oges, has delivered 378+ projects for operators, drilling contractors and service companies. 17 public case studies document the results. The group has 715+ energy-technology specialists and 171+ customers.'],
    ['Led by energy operators', 'Our founder spent three decades in global energy technology leadership. The rest of the leadership team also has real operating experience in energy.']];
  C.investors.blocks.forEach((b, i) => set(b, { t: ib[i][0], d: ib[i][1] }));
  set(C.partners, { h: 'For partners: advisors, technology partners and domain experts',
    p: 'We work with M&A advisors, technology and delivery partners, and energy specialists who help us find, evaluate and grow companies.',
    form_h: 'Tell us about the partnership', form_p: 'This goes to the team that evaluates partnerships. We will follow up personally.' });
  const pb = [['M&A advisors and intermediaries', 'Do you work with founders ready to scale? We evaluate quickly and pay fair value for genuine deal flow. A referral starts a long-term relationship.'],
    ['Technology and delivery partners', 'We work with integration partners, data and AI vendors and service providers who extend what we deliver to energy clients.'],
    ['Industry specialists and domain experts', 'We work with subsurface engineers, safety specialists and former operators. Our engineering teams build on their judgment.']];
  C.partners.blocks.forEach((b, i) => set(b, { t: pb[i][0], d: pb[i][1] }));
  set(C.portco, { h: 'For founders: keep running your company, with ScaleIQ behind you',
    p: 'This page is for founders who have built something real and are deciding, on their own terms, whether to take on backing.',
    form_h: 'Talk to ScaleIQ leadership', form_p: 'Your message goes straight to ScaleIQ leadership, not a sales inbox. Tell us about your company and why you are reaching out.',
    note: 'This starts a confidential conversation. Nothing is shared beyond it.' });
  const fq = [['Will I still run my company day to day?', 'Yes. We back the leaders already running the business. You keep your name, your team and control of daily decisions. What changes is the support around you: shared infrastructure, peer companies and permanent capital with no fixed exit date.'],
    ['What happens to my team?', 'Your team stays. We do not treat your people as a cost to cut after the deal. Portfolio companies keep hiring and keep their own leadership and culture. They gain engineering capacity, shared back-office systems and business development support.'],
    ['Is this conversation confidential?', 'Yes. Your message goes directly to ScaleIQ leadership, not a shared inbox or sales pipeline. If the first conversation goes nowhere, it stays private.']];
  C.portco.faq.forEach((f, i) => set(f, { t: fq[i][0], d: fq[i][1] }));

  /* ---------- page titles and search descriptions (Google: unique, descriptive, brand at the end) ---------- */
  window.SXMETA = {
    '/': ['AI Services Partner for the Energy Industry | ScaleIQ', 'ScaleIQ delivers AI services to energy operators and backs energy-technology companies with permanent capital to grow.'],
    '/about/overview': ['About ScaleIQ | Acquiring and Scaling AI Companies for Energy', 'ScaleIQ acquires and scales domain-led AI and software companies for the energy industry, helping each one sell more, sell new and deliver for less.'],
    '/about/leadership': ['Leadership Team | ScaleIQ', 'Meet the ScaleIQ leadership team, led by founder and CEO Rajeev Sonthalia, and read why he started ScaleIQ.'],
    '/about/culture': ['Join Us: Careers Across the ScaleIQ Group | ScaleIQ', 'How ScaleIQ and its specialist energy technology companies work: decisions close to the work, depth in one domain, and sharing what works.'],
    '/about/join-us': ['Careers Across the ScaleIQ Group | ScaleIQ', 'Open roles at ScaleIQ and at the specialist energy technology companies in its group, posted as they open.'],
    '/about/founders-note': ["Founder's Note from Rajeev Sonthalia | ScaleIQ", 'Why ScaleIQ exists, in the words of founder and CEO Rajeev Sonthalia, after three decades in the energy industry.'],
    '/about/companies': ['Our Companies | ScaleIQ', 'Oges, the first ScaleIQ portfolio company, and its products OgesOne, WIPA, HVMS and Udbhav for oil and gas operations.'],
    '/about/impact': ['Impact and Growth | ScaleIQ', 'What changes for a company after it joins ScaleIQ, projects delivered across energy operations, and the support every company gets.'],
    '/serve': ['Industries We Serve in Energy | ScaleIQ', 'ScaleIQ serves oil and gas companies, GCCs, energy companies, renewables and utilities, energy ISVs and oil service companies.'],
    '/services': ['Engineering, AI and Consulting Services for Energy | ScaleIQ', 'Application development, AI enablement, staff augmentation, product engineering, professional services and technical consulting for energy.'],
    '/products': ['Products for Oil and Gas Operations | ScaleIQ', 'OgesOne, WIPA, HVMS and Udbhav: software for upstream operations, well intervention, fleet management and AI innovation.'],
    '/resources/case-studies': ['Energy Case Studies | ScaleIQ', 'Case studies from live energy operations: drilling, reservoir modeling, safety, well intervention, fleet and innovation.'],
    '/resources/blogs': ['Energy Technology Blog | ScaleIQ', 'Articles on digital transformation, AI and engineering in the energy industry.'],
    '/contact': ['Contact ScaleIQ', 'Email, phone and address for ScaleIQ in Gurugram, plus a form to send us a message.'],
    '/contact/investors': ['For Investors: Request the Investor Deck | ScaleIQ', 'How ScaleIQ invests in energy technology, our traction and leadership, and how verified investors can request the deck.'],
    '/contact/partners': ['For Partners and M&A Advisors | ScaleIQ', 'How ScaleIQ works with M&A advisors, technology and delivery partners, and energy domain experts.'],
    '/contact/portfolio-companies': ['For Founders: Talk to ScaleIQ Leadership | ScaleIQ', 'What happens to your company and team if you join ScaleIQ, and how to start a confidential conversation.']
  };
  Object.keys(C.serve).forEach(k => { window.SXMETA['/serve/' + k] = [C.serve[k].name + ': Digital and AI Solutions | ScaleIQ', C.serve[k].intro[0]]; });
  Object.keys(C.services).forEach(k => { window.SXMETA['/services/' + k] = [C.services[k].name + ' for Energy | ScaleIQ', C.services[k].intro[0]]; });
  Object.keys(C.products).forEach(k => { window.SXMETA['/products/' + k] = [C.products[k].name + ' | ScaleIQ', C.products[k].desc]; });
})(window.CONTENT, window.SXPG);
