/* Contact pages copy (Dec 2026, round 4): Contact Us, For Investors, For Founders, For Partners.
   Story per page: a calm hero scene that shows the page's message → the sections that answer the reader's next questions →
   a letter to the right inbox (instead of a form) → the FAQ. Reasons and sources for every line: docs/content/pages/contact.md.
   Rules: one persona per page; people appear only as an email address; no reply times; no repeated group figures;
   no confidential deck figures; no partner names until agreements are signed; the phone number appears once (Contact Us). */
window.SXCT = (() => {
  const MAIL = { bd: SITE.email.business, inv: SITE.email.investors, pt: SITE.email.partners, gen: SITE.email.general };   // set in site.js
  const PHONE = [SITE.phone.shown, SITE.phone.dial];
  const HQ = SITE.address;
  // letter fields: { i: id, p: placeholder } is a blank; { s: id, o: options } is a choice
  const F = (i, p, w) => ({ i, p, w }), S = (s, o) => ({ s, o });

  const contact = {
    tag: 'Contact Us', h: 'Bring us the problem. We bring the specialists.', gold: 'We bring the specialists.',
    p: 'Energy companies come to ScaleIQ with problems in the reservoir, the well, the plant and the grid. We match each one to the company on our platform that knows that work best.',
    cta: 'Write to us',
    scene: { you: 'Your challenge', hub: 'ScaleIQ', to: 'Specialist companies' },
    hk: 'How it works', hh: 'From your problem to the right specialists',
    how: [['You describe the problem', 'A few lines in your own words are enough to start.'],
      ['We match the specialist company', 'We choose the company on the platform that knows that part of energy best.'],
      ['You work with people who have done it', 'Specialists who know the domain take it on, with ScaleIQ as your single point of contact.']],
    lk: 'Write to us', lh: 'Tell us what you are working on', lp: 'Describe the problem in a few lines. We will match it with the company on our platform that knows that work best.',
    side: [['General inquiries', MAIL.gen, 1], ['Office', HQ]],
    letter: { to: MAIL.bd, ref: 'BD', sub: v => v.area ? `A challenge in ${v.area}` : 'A challenge we would like to solve', dear: 'Dear ScaleIQ team,', sign: 'Regards,',
      lines: [['I am ', F('name', 'your name'), ', ', F('role', 'your role'), ' at ', F('co', 'company'), '.'],
        ['We are working on a challenge in ', S('area', ['drilling and completions', 'production and well operations', 'reservoir and subsurface', 'health and safety', 'logistics and fleet', 'refining and the plant', 'renewables and power', 'our capability center']), '.'],
        ['In short: ', F('what', 'the challenge, in one sentence', 1), '.'],
        ['Today it is ', S('stage', ['a live problem costing us time', 'a problem we are scoping', 'a pilot we want to scale', 'an idea we are exploring']), ', and we are looking for ', S('need', ['a solution built for it', 'a specialist team', 'an expert view on where to start']), '.'],
        ['We would value your view on it.']] },
    faqH: 'What energy companies ask us first',
    faq: [
      ['Will we work with people who understand oil and gas, or a general IT team?', 'With people who know your part of energy. Every company on the platform is built for energy, and we bring in the people who know your kind of problem.'],
      ['Who actually does the work?', 'The specialist company that knows your problem. ScaleIQ stays your single point of contact and brings in others when a project needs them.'],
      ['Can we start with one problem before committing to more?', 'Yes. You can start with one defined problem, see the result, and grow from there.'],
      ['Will it work with the systems we already run?', 'Yes. The work connects to the systems energy companies already use, such as historians, ERP and engineering tools, rather than replacing them.'],
      ['How do you handle our data and confidentiality?', 'Your data stays under your access rules, and we are happy to sign your NDA before you share anything sensitive.'],
      ['Do you work outside India?', 'Yes. ScaleIQ companies work with energy companies in India, the Middle East and Africa.'],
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
      ['ScaleIQ acquires them, connects them and scales them on one platform.', 'Each brings deep knowledge of its field. Together they share one sales engine, AI investment and new markets.']],
    nk: 'How we engage', nh: 'From first conversation to data room',
    next: [['A conversation with our founder', 'At a time that suits you, with the investor deck.'], ['Under NDA', 'Financials, the acquisition pipeline and company names.'], ['Data room', 'Full diligence material when you are ready.']],
    lk: 'Investor relations', lh: 'Let’s talk', lp: 'Tell us about your firm, what you invest in and what you would like to understand about ScaleIQ.',
    side: [],
    letter: { to: MAIL.inv, ref: 'INV', conf: 1, sub: v => `Investor conversation${v.co ? ', ' + v.co : ''}`, dear: 'Dear ScaleIQ leadership,', sign: 'Kind regards,',
      lines: [['I am ', F('name', 'your name'), ', ', F('role', 'your role'), ' at ', F('co', 'firm'), ', ', S('type', ['a family office', 'a venture capital fund', 'a private equity firm', 'an angel investor', 'a strategic investor']), '.'],
        ['Our focus is ', F('focus', 'energy technology, for example', 1), '.'],
        ['I would like to understand ', S('topic', ['how the model creates value', 'why domain-driven AI in energy, and why now', 'what changed at Oges', 'how you source and assess companies']), '.'],
        ['I would welcome a conversation with your founder, and a copy of the investor deck.']] },
    faqH: 'What investors ask us first',
    faq: [
      ['How does your buy-and-build model work?', 'Companies join one platform, and each continues the specialist work it is known for. ScaleIQ adds leadership, one go-to-market engine, AI investment and new markets. A product built by one company can be sold to the clients of all the others, and the mix shifts toward higher-complexity AI work.'],
      ['Why now?', 'AI in energy has moved into production, software has become cheaper to build, and domain specialists are starting profitable companies.'],
      ['Who is behind ScaleIQ?', 'A leadership team with decades in energy technology, led by founder and CEO Rajeev Sonthalia, who has spent more than thirty years in the industry. The full team is on our Leadership page.'],
      ['Is there proof the model works?', 'Yes. Since joining ScaleIQ, Oges has moved into new geographies, new client types and larger tenders. The figures are in the deck.'],
      ['How do you avoid overpaying for companies?', 'Every company is checked against more than one source, assessed by people who know the domain, and given a day-one value plan before the deal closes.'],
      ['What happens to founders after an acquisition?', "Their experience stays central to the company's work. ScaleIQ's leadership guides growth, sales, governance and AI investment."],
      ['Where can I see the numbers?', 'In the investor deck, shared in a conversation with our founder. Financials and the pipeline follow under NDA.']]
  };

  const founders = {
    tag: 'For Founders', h: 'Your expertise. A platform to scale it.', gold: 'A platform to scale it.',
    p: 'ScaleIQ acquires profitable, domain-focused AI and software companies in energy. Each company continues the work it is known for, and ScaleIQ opens the way to larger clients, new products and new markets.',
    cta: 'Write in confidence',
    scene: { you: 'Your company', hub: 'ScaleIQ', caps: ['Global sales', 'AI investment', 'New markets'] },
    pact: [['No commitment', 'A first conversation is only a conversation.'], ['Confidential', 'The conversation stays between you and ScaleIQ leadership.'], ['With leadership', 'You talk directly to the people who make the decisions.']],
    sk: 'What changes', sh: 'What you bring, and what ScaleIQ adds',
    stays: [['Domain expertise', 'Deep knowledge of how energy operations work.'], ['Client trust', 'Relationships earned through the quality of the work.'], ['Proven products', 'Software and AI already at work in energy operations.']],
    adds: [['Larger clients', 'A global sales team opens doors to major energy companies and bigger tenders.'], ['New products', 'Investment turns the company’s domain knowledge into new AI products.'], ['Better margins', 'AI in day-to-day delivery lowers the cost of each contract.']],
    hk: 'How it works', hh: 'From first conversation to day one',
    how: [['A confidential conversation', 'You speak directly with ScaleIQ leadership.'], ['Domain-led assessment', 'Specialists from your field of energy assess the company’s products, clients and delivery.'], ['Day-one value plan', 'Together, we agree where growth will come from first.'], ['Join the platform', 'The company joins the platform, and its day-to-day operations continue.']],
    lk: 'Talk to us', lh: 'Start a confidential conversation', lp: 'Tell us about your company and where you want to take it next. Your first conversation with us is confidential.',
    side: [],
    letter: { to: MAIL.gen, ref: 'FDR', conf: 1, sub: v => `Confidential: ${v.co || 'founder conversation'}`, dear: 'Dear ScaleIQ leadership,', sign: 'Regards,',
      lines: [['I am ', F('name', 'your name'), ', ', F('role', 'your role'), ' of ', F('co', 'company'), ', a team of ', S('size', ['under 25', '25 to 100', 'over 100']), ' working in ', S('area', ['drilling', 'production', 'reservoir', 'safety', 'fleet and logistics', 'the plant', 'renewables', 'another part of energy']), '.'],
        ['What we build: ', F('what', 'your work, in one line', 1), '.'],
        ['As we think about what comes next, our priority is ', S('next', ['reaching larger clients', 'entering new markets', 'investing in AI', 'the long-term future of the company']), '.'],
        ['I would like a confidential first conversation.']] },
    faqH: 'What founders ask us first',
    faq: [
      ['Do I commit to anything by talking to you?', 'No. You decide whether the conversation goes further, and when.'],
      ['Will my clients or team hear about this?', 'No. Your letter is kept confidential, and company details are shared under NDA.'],
      ['Will I still run my company?', "Day-to-day operations continue as they do today. ScaleIQ's leadership guides the overall direction, and we talk openly about your role before anything is agreed."],
      ['Will my company keep its name?', 'The name your clients know is part of what makes the company valuable. We discuss how it will appear alongside ScaleIQ early on.'],
      ['What happens to my people?', 'The people who know the work remain central to it, and they can call on experts across the platform.'],
      ['What do I gain beyond capital?', 'Access to larger clients and tenders, investment in new AI products, lower delivery costs, technology partners and new markets.'],
      ['How do you value a company?', 'We look at profitability, domain strength and delivery capability. Terms are discussed in confidence once both sides see a fit.'],
      ['We are not profitable yet. Should we still write?', 'We acquire profitable companies. If you are close, write anyway. It helps to know each other early.']]
  };

  const partners = {
    tag: 'For Partners', h: 'Two strengths. One partnership.', gold: 'One partnership.',
    p: 'We partner with technology, AI and regional companies as equals. You bring what you do best, we bring specialist energy companies and the clients they serve, and each side makes the other stronger.',
    cta: 'Propose a partnership',
    scene: { you: 'Your strengths', both: 'Together', we: 'ScaleIQ platform' },
    bk: 'How it works', bh: 'What each side brings',
    you: { k: 'You bring', items: ['Technology and platforms', 'AI models and tools', 'Local presence and relationships'] },
    we: { k: 'ScaleIQ brings', items: ['Specialist companies that know energy operations', 'Access to energy clients across the platform', 'Joint bids for large tenders'] },
    both: { k: 'Together', items: ['Bigger projects', 'New markets', 'Solutions neither could build alone'] },
    tk: 'Who we partner with', th: 'Kinds of partnership',
    types: [['Technology platforms', 'Industrial software and data platforms. Our companies implement and extend them for energy clients, and we bid on large tenders together.'],
      ['AI and model partners', 'Frontier models and AI tooling. Our domain experts turn them into solutions that run in real energy operations.'],
      ['Market partners', 'Regional partners with local presence. Together we take proven solutions into new geographies, such as the Middle East and Africa.']],
    lk: 'Talk to us', lh: 'Start a partnership', lp: 'Tell us what you bring and the opportunity you see. Together we can find where our strengths fit.',
    side: [],
    letter: { to: MAIL.pt, ref: 'PTR', sub: v => `Partnership: ${v.co || 'introduction'}`, dear: 'Dear ScaleIQ partnerships team,', sign: 'Regards,',
      lines: [['I am ', F('name', 'your name'), ', ', F('role', 'your role'), ' at ', F('co', 'organization'), '.'],
        ['We bring ', S('bring', ['a technology platform', 'AI models and tools', 'local presence in a market']), ': ', F('what', 'what it is, in one line', 1), '.'],
        ['Together, I believe we could ', F('opp', 'the opportunity you see', 1), '.'],
        ['I would be glad to explore it with you.']] },
    faqH: 'What partners ask us first',
    faq: [
      ['What do we actually get from partnering with ScaleIQ?', 'A route into every company on the platform and their energy clients, domain teams who implement your technology in real operations, and joint bids for tenders neither side would win alone.'],
      ['Will you compete with us?', 'Partnerships start where the two sides complement each other. Where there is overlap, we agree on how to handle it up front.'],
      ['Who delivers the work on your side?', "ScaleIQ's specialist companies: people who know drilling, production, safety and the plant."],
      ['How does the commercial side work?', 'It is agreed partnership by partnership, including exclusivity, to suit how each side goes to market.'],
      ['How does a first project start?', 'With one ScaleIQ company and one client opportunity. What works is then offered across the platform.'],
      ['Which regions do you cover?', 'India, the Middle East and Africa. Partners help us reach new markets.'],
      ['Who are your current partners?', 'We name partners on this page once agreements are final.']]
  };

  return { MAIL, PHONE, HQ, contact, investors, founders, partners };
})();
