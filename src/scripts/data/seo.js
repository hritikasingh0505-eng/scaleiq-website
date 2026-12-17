/* Page titles and search descriptions for every page. Loaded after copy.js.
   Title: "Page name | ScaleIQ". Description: one plain sentence, under 160 characters.
   SITE is the live address. Change it here, in index.html, robots.txt and sitemap.xml when the site gets its own domain. */
window.SXSEO = (() => {
  const SITE = 'https://scaleiqglobal.ogesone.com';
  const OG = 'img/hero/refinery-dusk.jpg';
  const P = {
    '/': ['Acquiring and Scaling AI Companies for Energy', 'ScaleIQ acquires and scales specialist AI companies for the energy industry, and gives energy companies one place to find them.'],
    '/about/overview': ['About', 'ScaleIQ acquires and scales domain-driven AI and software companies for the energy industry, and helps each one grow.'],
    '/about/model': ['The ScaleIQ Model', 'The ScaleIQ model explains how specialist energy technology companies join one group and grow together.'],
    '/about/how-we-grow': ['How We Grow', 'See how the ScaleIQ buy-and-build approach helps energy technology companies grow, and what we look for in a company.'],
    '/about/leadership': ['Leadership', 'Meet the ScaleIQ leadership team, led by founder and CEO Rajeev Sonthalia, and read why he started ScaleIQ.'],
    '/about/founders-note': ["Founder's Note", 'Founder and CEO Rajeev Sonthalia explains why ScaleIQ exists, after three decades in the energy industry.'],
    '/about/join-us': ['Join Us', 'See open roles and how people work across the ScaleIQ group of specialist energy technology companies.'],
    '/about/companies': ['Our Companies', 'Meet Oges, a ScaleIQ company, and its products for oil and gas operations: OgesOne, WIPA, HVMS and AI-Dynamis.'],
    '/about/impact': ['Impact & Growth', 'How specialist energy technology companies grow with ScaleIQ: market access, AI-led products and scalable delivery, under their own brand.'],
    '/serve': ['Whom We Serve', 'ScaleIQ companies work with oil and gas, GCCs, energy companies, renewables and utilities, energy ISVs and oil service companies.'],
    '/serve/oil-gas': ['Oil & Gas Companies', 'Digital and AI work for oil and gas companies, across upstream, midstream, downstream and retail.'],
    '/serve/gccs': ['GCCs', 'Support for global energy companies that design, launch and run Global Capability Centers in India.'],
    '/serve/energy': ['Energy Companies', 'One data foundation for energy companies that run conventional fuels, new energy systems and new business models.'],
    '/serve/renewables': ['Renewables & Utilities', 'One digital foundation that connects generation, grid and customer systems for renewable operators and utilities.'],
    '/serve/energy-isvs': ['Energy ISVs', 'Product engineering and energy expertise for independent software vendors that build products for the energy industry.'],
    '/serve/oil-service': ['Oil Service Companies', 'Digital tools that help oil service companies run many projects for many clients, reliably and safely.'],
    '/services': ['Our Services', 'Application development, AI enablement, staff augmentation, product engineering, professional services and consulting for energy.'],
    '/services/application-development-management': ['Application Development & Management', 'Energy applications built and managed to work with legacy systems, field workflows and daily operations.'],
    '/services/ai-enablement': ['AI Enablement', 'AI for energy companies that runs in production, earns trust and is tied to clear business results.'],
    '/services/staff-augmentation': ['Staff Augmentation', 'Specialist engineers for energy technology programs that run on tight timelines.'],
    '/services/product-eng': ['Product Engineering', 'Product engineering that keeps energy technology products improving and reliable across different deployments.'],
    '/services/professional-services': ['Professional Services', 'Implementation and integration that connect energy software to legacy OT, enterprise IT and specialized workflows.'],
    '/services/technical-consulting': ['Technical Consulting', 'Technical consulting that helps oil and gas companies modernize systems without disrupting production or safety.'],
    '/products': ['Products', 'OgesOne, WIPA, HVMS and AI-Dynamis: software for upstream operations, well intervention, fleet management and AI innovation.'],
    '/products/ogesone': ['OgesOne', 'OgesOne is a technical ERP that brings upstream oil and gas operations, services and logistics into one system.'],
    '/products/wipa': ['WIPA', 'WIPA helps upstream well services teams plan, run and report well interventions in one place.'],
    '/products/hvms': ['HVMS', 'HVMS is a fleet and logistics system that gives energy companies real-time tracking, scheduling and compliance.'],
    '/products/udbhav': ['AI-Dynamis', 'AI-Dynamis is an AI innovation program that helps energy teams explore and test AI on real operational problems.'],
    '/resources/case-studies': ['Case Studies', 'Case studies from live energy operations: drilling, reservoir modeling, safety, well intervention, fleet and innovation.'],
    '/resources/blogs': ['Blogs', 'Articles on AI, digital transformation and engineering in the energy industry.'],
    '/contact': ['Contact Us', 'Tell ScaleIQ about a problem in the reservoir, the well, the plant or the grid, and reach the right specialists.'],
    '/contact/founders': ['For Founders', 'See what stays with the company and what ScaleIQ adds when your energy AI or software company joins the group.'],
    '/contact/investors': ['For Investors', 'See why ScaleIQ acquires and scales AI companies for energy, and how to request the investor deck.'],
    '/contact/partners': ['For Partners', 'Partner with ScaleIQ to reach the specialist energy AI companies in the group and the energy clients they serve.'],
    '/terms': ['Terms of Use', 'The terms that cover how you may use the ScaleIQ website and its content.'],
    '/privacy': ['Privacy Policy', 'What information the ScaleIQ website collects, why it is collected and the choices you have.']
  };
  // long articles: title from the article, description written here
  const D = {
    'udbhav-ai-innovation-ecosystem': 'How an oil and gas company turned an AI hackathon into a lasting innovation program.',
    'hvms-heavy-vehicle-management': 'How an energy services company moved from reactive fleet decisions to data-driven fleet management.',
    'ai-reservoir-modelling': 'How an energy operator used AI to turn slow reservoir studies into faster, up-to-date models.',
    'upstream-command-control-center': 'How an upstream operator brought data from more than 50 fields into one real-time view.',
    'drilling-optimization-predictive-analytics': 'How predictive analytics helped an operator reduce non-productive time in drilling.',
    'completion-string-design-optimization': 'How engineers made completion string design faster and more consistent across wells.',
    'completion-tool-standardization-multi-well': 'How a structured digital framework made completion tool selection consistent across many wells.',
    'completion-tool-inventory-intelligence': 'How one inventory system gave engineers a clear view of completion tools across locations.',
    'completion-tool-analytics-engineering': 'How engineers gained faster access to completion tool data held in separate systems.',
    'ai-powered-risk-detection-hseq': 'How AI reads scattered safety reports to find operational risks earlier.',
    'digitizing-safety-observations-computer-vision': 'How computer vision turns handwritten safety observations into data that teams can analyze.',
    'ai-driven-safety-intelligence-platform': 'How one platform connects safety data from separate systems to give a clear view of risk.',
    'safety-card-digitization-oil-gas': 'How oil and gas teams replaced manual safety cards with real-time digital reporting.',
    'predictive-safety-risk-analytics': 'How predictive analytics helps safety teams act before incidents happen.',
    'digitizing-well-intervention-opportunity-management': 'How engineers capture, evaluate and prioritize well intervention opportunities in one system.',
    'well-intervention-planning-unit-utilization': 'How a shared planning workspace improved well intervention schedules and the use of units.',
    'well-intervention-performance-analytics': 'How operational data helps teams plan and improve well intervention performance.',
    'why-digital-transformation-fails': 'Why companies with digital systems, dashboards and reports still lack clarity when it matters most.',
    'operating-models-struggling': 'Why the way operations are structured no longer reflects how they actually work.',
    'decisions-lose-clarity': 'Why decisions lose their original context as they move across teams, systems and layers.',
    'oil-gas-digital-investment': 'Why the same challenges return in oil and gas operations after years of digital investment.',
    'nature-of-work-oil-gas-changing': 'How everyday work in oil and gas is changing, quietly and step by step.',
    'standardization-challenge-oil-gas': 'Why a process that works well at one oil and gas site does not always fit another.',
    'gcc-fail-global-operations': 'Why many Global Capability Centers never become a full part of global operations.'
  };
  const ALIAS = { '/about/culture': '/about/join-us', '/contact/portfolio-companies': '/contact/founders' };
  const set = (sel, attr, v) => { const e = document.querySelector(sel); if (e) e.setAttribute(attr, v); };
  // called by the router each time a page opens, and by the Case Studies / Blogs tabs
  function apply(path, fallback) {
    let p = path.replace(/\/+$/, '') || '/'; p = ALIAS[p] || p;
    const slug = p.split('/').pop(), article = /^\/resources\/(blogs|case-studies)\/./.test(p) && D[slug];
    const m = P[p], title = m ? m[0] + ' | ScaleIQ' : fallback, desc = m ? m[1] : article || P['/'][1], found = !!(m || article);
    const img = article ? (/blogs/.test(p) ? 'img/blog/' : 'img/cases/') + slug + '.jpg' : OG, url = SITE + (p === '/' ? '/' : '/#' + p);
    document.title = title;
    set('meta[name="description"]', 'content', desc); set('meta[name="robots"]', 'content', found ? 'index, follow' : 'noindex, follow');
    set('link[rel="canonical"]', 'href', url); set('meta[property="og:url"]', 'content', url);
    set('meta[property="og:title"]', 'content', title); set('meta[property="og:description"]', 'content', desc); set('meta[property="og:image"]', 'content', SITE + '/' + img);
  }
  return { apply };
})();
