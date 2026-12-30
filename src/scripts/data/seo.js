/* Page titles and search descriptions for every page. 
   Title: "Page name | ScaleIQ". Description: one plain sentence, under 160 characters.
   The live address is in site.js. npm run build writes these into each page's own file and lists every page in sitemap.xml. */
window.SXSEO = (() => {
  const LIVE = SITE.url;
  const OG = '/img/hero/refinery-dusk.jpg';
  const P = {
    '/': ['Acquiring and Scaling AI Companies for Energy', 'ScaleIQ acquires and scales specialist AI companies for the energy industry, and gives energy companies one place to find them.'],
    '/about/overview': ['Specialist AI Companies for Energy', 'ScaleIQ acquires and scales domain-driven AI and software companies for the energy industry, and helps each one grow.'],
    '/about/model': ['The ScaleIQ Model', 'The ScaleIQ model explains how specialist energy technology companies join one group and grow together.'],
    '/about/how-we-grow': ['How We Grow', 'See how the ScaleIQ buy-and-build approach helps energy technology companies grow, and what we look for in a company.'],
    '/about/leadership': ['Leadership Team in Energy Technology', 'Meet the ScaleIQ leadership team, led by founder and CEO Rajeev Sonthalia, and read why he started ScaleIQ.'],
    '/about/founders-note': ["Founder's Note", 'Founder and CEO Rajeev Sonthalia explains why ScaleIQ exists, after three decades in the energy industry.'],
    '/about/join-us': ['Careers in Energy Technology and AI', 'See open roles and how people work across the ScaleIQ group of specialist energy technology companies.'],
    '/about/companies': ['Our Companies: Oil and Gas Software', 'Meet Oges, a ScaleIQ company, and its products for oil and gas operations: OgesOne, WIPA, HVMS and AI-Dynamis.'],
    '/about/impact': ['How Energy Technology Companies Grow', 'How specialist energy technology companies grow with ScaleIQ: market access, AI-led products and scalable delivery, under their own brand.'],
    '/serve': ['Energy Industries We Serve', 'ScaleIQ companies work with oil and gas, GCCs, energy companies, renewables and utilities, energy ISVs and oil service companies.'],
    '/serve/oil-gas': ['AI and Software for Oil and Gas Companies', 'Digital and AI work for oil and gas companies, across upstream, midstream, downstream and retail.'],
    '/serve/gccs': ['Energy Capability Centers (GCCs) in India', 'Support for global energy companies that design, launch and run Global Capability Centers in India.'],
    '/serve/energy': ['Data and AI for Energy Companies', 'One data foundation for energy companies that run conventional fuels, new energy systems and new business models.'],
    '/serve/renewables': ['Software for Renewables and Utilities', 'One digital foundation that connects generation, grid and customer systems for renewable operators and utilities.'],
    '/serve/energy-isvs': ['Product Engineering for Energy ISVs', 'Product engineering and energy expertise for independent software vendors that build products for the energy industry.'],
    '/serve/oil-service': ['Software for Oil Service Companies', 'Digital tools that help oil service companies run many projects for many clients, reliably and safely.'],
    '/services': ['AI and Software Services for Energy', 'Application development, AI enablement, staff augmentation, product engineering, professional services and consulting for energy.'],
    '/services/application-development-management': ['Application Development for Energy', 'Energy applications built and managed to work with legacy systems, field workflows and daily operations.'],
    '/services/ai-enablement': ['AI Enablement for Energy Companies', 'AI for energy companies that runs in production, earns trust and is tied to clear business results.'],
    '/services/staff-augmentation': ['Staff Augmentation for Energy Technology', 'Specialist engineers for energy technology programs that run on tight timelines.'],
    '/services/product-eng': ['Product Engineering for Energy Software', 'Product engineering that keeps energy technology products improving and reliable across different deployments.'],
    '/services/professional-services': ['Energy Software Implementation Services', 'Implementation and integration that connect energy software to legacy OT, enterprise IT and specialized workflows.'],
    '/services/technical-consulting': ['Technical Consulting for Oil and Gas', 'Technical consulting that helps oil and gas companies modernize systems without disrupting production or safety.'],
    '/products': ['Oil and Gas Software Products', 'OgesOne, WIPA, HVMS and AI-Dynamis: software for upstream operations, well intervention, fleet management and AI innovation.'],
    '/products/ogesone': ['OgesOne: Technical ERP for Oil and Gas', 'OgesOne is a technical ERP that brings upstream oil and gas operations, services and logistics into one system.'],
    '/products/wipa': ['WIPA: Well Intervention Planning Software', 'WIPA helps upstream well services teams plan, run and report well interventions in one place.'],
    '/products/hvms': ['HVMS: Fleet Management System for Energy', 'HVMS is a fleet and logistics system that gives energy companies real-time tracking, scheduling and compliance.'],
    '/products/udbhav': ['AI-Dynamis: AI Innovation Program for Energy', 'AI-Dynamis is an AI innovation program that helps energy teams explore and test AI on real operational problems.'],
    '/resources/case-studies': ['Energy AI and Software Case Studies', 'Case studies from live energy operations: drilling, reservoir modeling, safety, well intervention, fleet and innovation.'],
    '/resources/blogs': ['Energy AI and Digital Transformation Blogs', 'Articles on AI, digital transformation and engineering in the energy industry.'],
    '/contact': ['Contact Us', 'Tell ScaleIQ about a problem in the reservoir, the well, the plant or the grid, and reach the right specialists.'],
    '/contact/founders': ['For Founders of Energy AI Companies', 'See what stays with the company and what ScaleIQ adds when your energy AI or software company joins the group.'],
    '/contact/investors': ['For Investors in Energy AI Companies', 'See why ScaleIQ acquires and scales AI companies for energy, and how to request the investor deck.'],
    '/contact/partners': ['Partner with Energy AI Companies', 'Partner with ScaleIQ to reach the specialist energy AI companies in the group and the energy clients they serve.'],
    '/terms': ['Terms of Use', 'The terms that cover how you may use the ScaleIQ website and its content.'],
    '/privacy': ['Privacy Policy', 'What information the ScaleIQ website collects, why it is collected and the choices you have.']
  };
  // long articles: a shorter title for search. An article that is not listed uses its own heading. The heading on the page never changes
  const T = {
    'udbhav-ai-innovation-ecosystem': 'AI-Dynamis: Building an AI Innovation Program',
    'hvms-heavy-vehicle-management': 'HVMS: Data-Driven Fleet Management for Energy',
    'ai-reservoir-modelling': 'AI Reservoir Modeling for Real-Time Decisions',
    'upstream-command-control-center': 'Upstream Command Center: One View of Field Data',
    'drilling-optimization-predictive-analytics': 'Drilling Optimization with Predictive Analytics',
    'completion-tool-standardization-multi-well': 'Completion Tool Standardization Across Wells',
    'completion-tool-analytics-engineering': 'Completion Tool Analytics for Engineers',
    'ai-powered-risk-detection-hseq': 'AI Risk Detection in Oil and Gas Operations',
    'digitizing-safety-observations-computer-vision': 'Computer Vision for Safety Observations',
    'safety-card-digitization-oil-gas': 'Digital Safety Cards for Oil and Gas',
    'predictive-safety-risk-analytics': 'Predictive Safety Analytics for Oil and Gas',
    'digitizing-well-intervention-opportunity-management': 'Well Intervention Opportunity Management',
    'well-intervention-planning-unit-utilization': 'Well Intervention Planning and Unit Utilization',
    'well-intervention-performance-analytics': 'Well Intervention Performance Analytics',
    'why-digital-transformation-fails': 'Why Digital Transformation Fails in Operations',
    'operating-models-struggling': 'Why Operating Models Fall Behind Operations',
    'oil-gas-digital-investment': 'Why Oil and Gas Digital Investment Falls Short',
    'nature-of-work-oil-gas-changing': 'How Work in Oil and Gas Is Quietly Changing',
    'standardization-challenge-oil-gas': 'Why Standardization Is Hard in Oil and Gas',
    'gcc-fail-global-operations': 'Why Most GCCs Fail to Join Global Operations'
  };
  // long articles: description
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
  const ALIAS = { '/about/culture': '/about/join-us', '/contact/portfolio-companies': '/contact/founders' };   // old addresses that open another page
  const MAIN = { '/about/founders-note': '/about/leadership' };   // same content on two pages: search engines are pointed to the second one
  const set = (sel, attr, v) => { const e = document.querySelector(sel); if (e) e.setAttribute(attr, v); };
  const HIDDEN = ['/about/model', '/about/how-we-grow'];   // no menu or page links to these: they open, but stay out of search and the sitemap
  // everything search engines and link previews read about one page
  function meta(path, fallback) {
    const p = ALIAS[path] || path;
    const slug = p.split('/').pop(), article = /^\/resources\/(blogs|case-studies)\/./.test(p) && D[slug];
    const m = P[p], main = MAIN[p] || p, title = m ? m[0] + ' | ScaleIQ' : article && T[slug] ? T[slug] + ' | ScaleIQ' : fallback, desc = m ? m[1] : article || P['/'][1], found = !!(m || article) && !HIDDEN.includes(p);
    const img = article ? (/blogs/.test(p) ? '/img/blog/' : '/img/cases/') + slug + '.jpg' : OG, url = LIVE + (main === '/' ? '/' : main + '/');
    return { title, desc, url, img: LIVE + img, robots: found ? 'index, follow' : 'noindex, follow' };
  }
  // called by the router each time a page opens, and by the Case Studies / Blogs tabs
  function apply(path, fallback) {
    const { title, desc, url, img, robots } = meta(path, fallback);
    document.title = title;
    set('meta[name="description"]', 'content', desc); set('meta[name="robots"]', 'content', robots);
    set('link[rel="canonical"]', 'href', url); set('meta[property="og:url"]', 'content', url);
    set('meta[property="og:title"]', 'content', title); set('meta[property="og:description"]', 'content', desc); set('meta[property="og:image"]', 'content', img);
  }
  // every page of the site: list = in the sitemap, extra = opens, but is left out of it
  const pages = () => ({ list: [...Object.keys(P).filter(p => !MAIN[p] && !HIDDEN.includes(p)), ...Object.keys(SXCS.detail).map(s => '/resources/case-studies/' + s), ...CONTENT.blogs.map(b => '/resources/blogs/' + b.slug)], extra: [...HIDDEN, ...Object.keys(MAIN), ...Object.keys(ALIAS)] });
  return { apply, meta, pages };
})();
