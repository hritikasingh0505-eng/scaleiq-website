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
  set(C.founder, { h: 'Three decades inside the energy industry teaches you where the real gaps are.' });   // reference wording

  /* ---------- People & Culture ---------- */
  /* Leadership page: wording as on scaleiqglobal.ogesone.com/people-culture/leadership (kept from pages.js) */
  set(C.culture, { h: 'Our culture: small teams with the backing of a group',
    p: ['We work in an industry where mistakes are expensive and downtime is not an option.', 'That shapes how we work every day.'],
    items: [{ n: '01', t: 'Small, accountable teams', d: 'Ownership stays with the people doing the work.' },
      { n: '02', t: 'Depth over breadth', d: 'We hire people who want to go deep into one hard problem.' },
      { n: '03', t: 'Investing and engineering together', d: 'Our people work on both sides of ScaleIQ, which keeps judgment sharp.' }] });
  set(C.join, { h: 'Careers at ScaleIQ: engineering, investing and business development',
    p: 'We are a small team that invests in energy-technology companies and builds the systems energy runs on. We hire people who know energy, or want to.',
    every_h: 'In every role at ScaleIQ' });
  P.join[0].h = 'Engineering: build the systems energy operations run on';
  P.join[0].b = ['Own real production systems, not tickets in a queue.', 'Work across data, AI and product engineering.', 'See how energy operators use what you build.'];
  P.join[1].h = 'Investing and business development: choose and grow companies';
  P.join[1].b = ['Evaluate energy-technology companies and their founders.', 'Build long-term relationships across the industry.', 'Combine financial judgment with domain expertise.'];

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
    // ordered to match the six journey pictures: reservoir, rig, fleet, process unit, well site, innovation centre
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
      { k: 'open', t: 'Your company could be next', d: 'ScaleIQ has room for the companies that join next.', l: 'See what we look for', href: '#/contact/portfolio-companies' }],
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
    ['Led by energy operators', 'Our founder spent three decades in global energy technology leadership at SLB. The rest of the leadership team also has real operating experience in energy.']];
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
    '/about/overview': ['About ScaleIQ: Permanent Capital for Energy Technology | ScaleIQ', 'Why ScaleIQ exists, our buy-and-build model, who we work with, how we grow companies, and a note from our founder.'],
    '/about/leadership': ['Leadership Team | ScaleIQ', 'Meet the ScaleIQ leadership team: energy industry veterans led by founder and CEO Rajeev Sonthalia.'],
    '/about/culture': ['Our Culture: Small, Accountable Teams | ScaleIQ', 'How ScaleIQ works: small accountable teams, depth over breadth, and people who work across investing and engineering.'],
    '/about/join-us': ['Careers in Energy Technology | ScaleIQ', 'Engineering, investing and business development roles at ScaleIQ. No openings right now; get in touch to be considered.'],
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
