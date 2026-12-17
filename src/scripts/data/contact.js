/* Contact pages copy (Dec 2026, round 4): Contact Us, For Investors, For Founders, For Partners.
   Story per page: a calm hero scene that shows the page's message → the sections that answer the reader's next questions →
   a letter to the right inbox (instead of a form) → the FAQ. Reasons and sources for every line: docs/content/pages/contact.md.
   Rules: one persona per page; people appear only as an email address; no reply times; no repeated group figures;
   no confidential deck figures; no partner names until agreements are signed; the phone number appears once (Contact Us). */
window.SXCT = (() => {
  const MAIL = { bd: 'chitwan.garg@scaleiqglobal.com', inv: 'rajeev.sonthalia@scaleiqglobal.com', pt: 'rajvardhan.singh@scaleiqglobal.com', gen: 'contact@scaleiqglobal.com' };
  const PHONE = ['(+91) 98211 06466', '+919821106466'];
  const HQ = ['5th Floor, Tower B, Pioneer Urban Square', 'Golf Course Ext Rd, Sector 62, Gurugram 122098, India'];
  // letter fields: { i: id, p: placeholder } is a blank; { s: id, o: options } is a choice
  const F = (i, p, w) => ({ i, p, w }), S = (s, o) => ({ s, o });

  const contact = {
    tag: 'Contact Us', h: 'Bring us the problem. We bring the specialists.', gold: 'We bring the specialists.',
    p: 'Energy companies come to ScaleIQ with problems in the reservoir, the well, the plant and the grid. We match each one to the company in our group that knows that work best.',
    cta: 'Write to us',
    scene: { you: 'Your challenge', hub: 'ScaleIQ', to: 'Specialist companies' },
    hk: 'How it works', hh: 'From your problem to the right specialists',
    how: [['You describe the problem', 'A few lines in your own words are enough to start.'],
      ['We match the specialist company', 'We choose the company in the group that knows that part of energy best.'],
      ['You work with people who have done it', 'Specialists who know the domain take it on, with ScaleIQ as your single point of contact.']],
    lk: 'Write to us', lh: 'Tell us what you are working on', lp: 'Fill in the letter. It goes straight to our business team.',
    side: [['General inquiries', MAIL.gen, 1], ['Office', HQ]],
    letter: { to: MAIL.bd, toName: 'Business team, ScaleIQ', ref: 'BD', sub: v => v.area ? `A challenge in ${v.area}` : 'A challenge we would like to solve', route: v => v.area ? `${cap(v.area)} specialists` : 'The right specialists', dear: 'Dear ScaleIQ team,', btn: 'Send letter', sign: 'Regards,',
      lines: [['I am ', F('role', 'your role'), ' at ', F('co', 'company'), '.'],
        ['We are working on a challenge in ', S('area', ['drilling and completions', 'production and well operations', 'reservoir and subsurface', 'health and safety', 'logistics and fleet', 'refining and the plant', 'renewables and power', 'our capability center']), '.'],
        ['In short: ', F('what', 'the challenge, in one sentence', 1), '.'],
        ['Today it is ', S('stage', ['a live problem costing us time', 'a problem we are scoping', 'a pilot we want to scale', 'an idea we are exploring']), ', and we are looking for ', S('need', ['a solution built for it', 'a specialist team', 'an expert view on where to start']), '.'],
        ['We would value your view on it.']] },
    faqH: 'What energy teams ask us first',
    faq: [
      ['Will we work with people who understand oil and gas, or a general IT team?', 'With people who know your part of energy. Every company in the group is a specialist in one domain, and we bring in the one that matches your problem.'],
      ['Who actually does the work?', 'The specialist company from our group that knows your problem. ScaleIQ stays your single point of contact and brings in more of the group when a project needs it.'],
      ['Can we start with one problem before committing to more?', 'Yes. You can start with one defined problem, see the result, and grow from there.'],
      ['Will it work with the systems we already run?', 'Yes. The work connects to the systems energy companies already use, such as historians, ERP and engineering tools, rather than replacing them.'],
      ['How do you handle our data and confidentiality?', 'Your data stays under your access rules, and we are happy to sign your NDA before you share anything sensitive.'],
      ['Do you work outside India?', 'Yes. The group works with energy companies in India, the Middle East and Africa.'],
      ['Can we see work you have done before?', 'Yes. Our case studies show the problem, what was built and the results, across drilling, production, safety, fleet and AI.']]
  };

  const investors = {
    tag: 'For Investors', h: 'Backing the engineers who keep the world’s energy running', gold: 'keep the world’s energy running',
    p: 'ScaleIQ acquires and scales domain-driven AI companies for the global energy industry. We would welcome the chance to walk you through the opportunity.',
    cta: 'Start a conversation',
    scene: { a: 'Acquire', f: 'Federate', r: 'Re-rate' },
    wk: 'Why this, why now', wh: 'Three lines that explain ScaleIQ',
    thesis: [['AI in energy has moved from pilots to production.', 'Energy companies now run AI in the subsurface, in drilling, in production and in their plants.'],
      ['The hardest problems need domain experts, and they sit in small specialist companies.', 'Building software now costs less. Engineers with deep domain knowledge are starting companies, and many are already profitable.'],
      ['ScaleIQ acquires them, connects them and scales them as one group.', 'Each keeps its leaders, clients and IP. Together they share one sales engine, AI investment and new markets.']],
    nk: 'How we engage', nh: 'From first conversation to data room',
    next: [['A conversation with our founder', 'At a time that suits you, with the investor deck.'], ['Under NDA', 'Financials, the acquisition pipeline and company names.'], ['Data room', 'Full diligence material when you are ready.']],
    lk: 'Investor relations', lh: 'Let’s talk', lp: 'Your letter goes to our founder, Rajeev Sonthalia, who will be in touch personally with the investor deck.',
    side: [],
    letter: { to: MAIL.inv, toName: 'Office of the Founder, ScaleIQ', ref: 'INV', conf: 1, sub: v => `Investor conversation${v.co ? ', ' + v.co : ''}`, route: () => 'Our founder', dear: 'Dear ScaleIQ leadership,', btn: 'Send to our founder', sign: 'Kind regards,',
      lines: [['I am ', F('role', 'your role'), ' at ', F('co', 'firm'), ', ', S('type', ['a family office', 'a venture capital fund', 'a private equity firm', 'an angel investor', 'a strategic investor']), '.'],
        ['Our focus is ', F('focus', 'energy technology, for example', 1), '.'],
        ['I would like to understand ', S('topic', ['how the model creates value', 'why domain-driven AI in energy, and why now', 'what changed at Oges', 'how you source and assess companies']), '.'],
        ['I would welcome a conversation with your founder, and a copy of the investor deck.']] },
    faqH: 'What investors ask us first',
    faq: [
      ['How is this different from a typical roll-up?', 'Companies are federated, not merged. Each keeps its own leaders, clients and IP, while the group adds one go-to-market engine, AI investment and new markets. A product built by one company can be sold to the clients of all the others, and the mix shifts toward higher-complexity AI work.'],
      ['Why now?', 'AI in energy has moved into production, software has become cheaper to build, and domain specialists are starting profitable companies. The window to bring them together is five to six years.'],
      ['Who is behind ScaleIQ?', 'A leadership team with decades in energy technology, led by founder and CEO Rajeev Sonthalia, who has spent more than thirty years in the industry. The full team is on our Leadership page.'],
      ['Is there proof the model works?', 'Yes. Oges, the first company in the group, has moved into new geographies, new client types and larger tenders since joining. The figures are in the deck.'],
      ['How do you avoid overpaying for companies?', 'Deals come off-market through industry relationships. Every company is checked against more than one source, assessed by people who know the domain, and given a day-one value plan before the deal closes.'],
      ['What happens to founders after an acquisition?', 'Delivery leaders stay in charge of their companies. ScaleIQ adds governance, sales reach and AI investment around them.'],
      ['Where can I see the numbers?', 'In the investor deck, shared in a conversation with our founder. Financials and the pipeline follow under NDA.']]
  };

  const founders = {
    tag: 'For Founders', h: 'Run your company. Grow it with a group behind you.', gold: 'a group behind you.',
    p: 'ScaleIQ acquires profitable, domain-focused AI and software companies in energy. The name, IP, clients, leaders and team stay with the company. ScaleIQ adds the reach and investment that are hard to build alone.',
    cta: 'Write in confidence',
    scene: { you: 'Your company', hub: 'ScaleIQ', caps: ['Global sales', 'AI investment', 'New markets'] },
    pact: [['No commitment', 'A first conversation is only a conversation.'], ['Confidential', 'Your clients and team hear nothing from us.'], ['With leadership', 'You talk to the people who decide, not a sales team.']],
    sk: 'What changes', sh: 'What stays with the company, and what ScaleIQ adds',
    stays: [['Leaders and team', 'The people who run the company today continue to run it.'], ['Clients', 'Clients keep working with the people they already trust.'], ['Name and IP', 'The brand, the products and the IP stay where they were built.']],
    adds: [['Larger clients', 'A global sales team opens doors to major energy companies and bigger tenders.'], ['New products', 'Investment turns the company’s domain knowledge into new AI products.'], ['Better margins', 'AI in day-to-day delivery lowers the cost of each contract.']],
    hk: 'How it works', hh: 'From first conversation to day one',
    how: [['A confidential conversation', 'You speak directly with ScaleIQ leadership.'], ['Domain-led assessment', 'Specialists from your field of energy assess the company’s products, clients and delivery.'], ['Day-one value plan', 'Together, we agree on what changes from day one and what stays the same.'], ['Join the group', 'The company joins the group under its own name, with you still leading it.']],
    lk: 'Talk to us', lh: 'Start a confidential conversation', lp: 'Your letter is read by ScaleIQ leadership only.',
    side: [],
    letter: { to: MAIL.gen, toName: 'Leadership, ScaleIQ', ref: 'FDR', conf: 1, sub: v => `Confidential: ${v.co || 'founder conversation'}`, route: () => 'ScaleIQ leadership', dear: 'Dear ScaleIQ leadership,', btn: 'Send in confidence', sign: 'Regards,',
      lines: [['I am ', F('role', 'your role'), ' of ', F('co', 'company'), ', a team of ', S('size', ['under 25', '25 to 100', 'over 100']), ' working in ', S('area', ['drilling', 'production', 'reservoir', 'safety', 'fleet and logistics', 'the plant', 'renewables', 'another part of energy']), '.'],
        ['What we build: ', F('what', 'your work, in one line', 1), '.'],
        ['As we think about what comes next, our priority is ', S('next', ['reaching larger clients', 'entering new markets', 'investing in AI', 'the long-term future of the company']), '.'],
        ['I would like a confidential first conversation.']] },
    faqH: 'What founders ask us first',
    faq: [
      ['Do I commit to anything by talking to you?', 'No. You decide whether the conversation goes further, and when.'],
      ['Will my clients or team hear about this?', 'No. Only ScaleIQ leadership reads your letter, and company details are shared under NDA.'],
      ['Will I still run my company?', 'Yes. You and your leaders run it day to day. ScaleIQ guides its growth and adds sales, AI investment, governance and partners.'],
      ['Will my company’s name disappear?', 'No. Each company in the group keeps its own identity: its name, its leaders, its clients and its IP.'],
      ['What happens to my people?', 'They stay with the company. ScaleIQ strengthens the support around them and does not replace the people who do the work.'],
      ['What do I gain beyond capital?', 'Access to larger clients and tenders, investment in new AI products, lower delivery costs, technology partners and new markets.'],
      ['How do you value a company?', 'We look at profitability, domain strength and delivery capability. Terms are discussed in confidence once both sides see a fit.'],
      ['We are not profitable yet. Should we still write?', 'We acquire profitable companies. If you are close, write anyway. It helps to know each other early.']]
  };

  const partners = {
    tag: 'For Partners', h: 'Two strengths. One partnership.', gold: 'One partnership.',
    p: 'We partner with technology, AI and regional companies as equals. You bring what you do best, we bring specialist energy companies and the clients they serve, and each side makes the other stronger.',
    cta: 'Propose a partnership',
    scene: { you: 'Your strengths', both: 'Together', we: 'ScaleIQ group' },
    bk: 'How it works', bh: 'What each side brings',
    you: { k: 'You bring', items: ['Technology and platforms', 'AI models and tools', 'Local presence and relationships'] },
    we: { k: 'ScaleIQ brings', items: ['Specialist companies that know energy operations', 'Access to energy clients across the group', 'Joint bids for large tenders'] },
    both: { k: 'Together', items: ['Bigger projects', 'New markets', 'Solutions neither could build alone'] },
    tk: 'Who we partner with', th: 'Kinds of partnership',
    types: [['Technology platforms', 'Industrial software and data platforms. Our companies implement and extend them for energy clients, and we bid on large tenders together.'],
      ['AI and model partners', 'Frontier models and AI tooling. Our domain experts turn them into solutions that run in real energy operations.'],
      ['Market partners', 'Regional partners with local presence. Together we take proven solutions into new geographies, such as the Middle East and Africa.']],
    lk: 'Talk to us', lh: 'Start a partnership', lp: 'Your letter goes to our partnerships lead.',
    side: [],
    letter: { to: MAIL.pt, toName: 'Partnerships, ScaleIQ', ref: 'PTR', sub: v => `Partnership: ${v.co || 'introduction'}`, route: () => 'Partnerships lead', dear: 'Dear ScaleIQ partnerships team,', btn: 'Send letter', sign: 'Regards,',
      lines: [['I am ', F('role', 'your role'), ' at ', F('co', 'organization'), '.'],
        ['We bring ', S('bring', ['a technology platform', 'AI models and tools', 'local presence in a market']), ': ', F('what', 'what it is, in one line', 1), '.'],
        ['Together, I believe we could ', F('opp', 'the opportunity you see', 1), '.'],
        ['I would be glad to explore it with you.']] },
    faqH: 'What partners ask us first',
    faq: [
      ['What do we actually get from partnering with ScaleIQ?', 'A route into every company in the group and their energy clients, domain teams who implement your technology in real operations, and joint bids for tenders neither side would win alone.'],
      ['Will you compete with us?', 'Partnerships start where the two sides complement each other. Where there is overlap, we agree on how to handle it up front.'],
      ['Who delivers the work on your side?', 'The specialist companies in the group, people who know drilling, production, safety and the plant.'],
      ['How does the commercial side work?', 'It is agreed partnership by partnership, including exclusivity, to suit how each side goes to market.'],
      ['How does a first project start?', 'With one company in the group and one client opportunity. What works is then offered across the group.'],
      ['Which regions do you cover?', 'India, the Middle East and Africa, and partners help the group reach new markets.'],
      ['Who are your current partners?', 'We name partners on this page once agreements are final.']]
  };

  function cap(s) { return String(s || '').replace(/^\w/, c => c.toUpperCase()); }
  return { MAIL, PHONE, HQ, contact, investors, founders, partners };
})();
