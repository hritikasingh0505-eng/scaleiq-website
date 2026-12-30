/* Page text: the About page, and the cards on the overview pages (Leadership, Our Companies, Our Work).
   What you read here is exactly what the site shows. The pages are built in app.js. */
window.SXPG = {

  /* Leadership (/about/leadership): portraits, LinkedIn links and approach cards */
  leadership: {
    photos: {
      'Rajeev Sonthalia': '/img/rajeev.jpg',
      'Chitwan Garg': '/img/leaders/chitwan.jpg',
      'Amit Ranjan': '/img/leaders/amit.jpg',
      'Kapil Tyagi': '/img/leaders/kapil.jpg',
      'Rajvardhan Singh': '/img/leaders/rajvardhan.jpg'
    },
    linkedin: {
      'Rajeev Sonthalia': 'https://www.linkedin.com/in/rajeev-sonthalia-aa030a/',
      'Chitwan Garg': 'https://www.linkedin.com/in/chitwan-garg-312a771/',
      'Amit Ranjan': 'https://www.linkedin.com/in/amit-ranjan-60a0042a/',
      'Kapil Tyagi': 'https://www.linkedin.com/in/katyagi/',
      'Rajvardhan Singh': 'https://www.linkedin.com/in/rajvardhan-singh-9246263a/'
    },
    approach: [
      {
        t: 'Built on energy experience',
        d: "ScaleIQ's leaders have spent their careers in energy and energy technology. That experience guides which companies we back and how we help them grow."
      },
      {
        t: 'One leader for each lever',
        d: 'Business, solutions, new markets and corporate development each have a leader. Together they cover what a company needs to grow.'
      },
      {
        t: 'Working beside company leaders',
        d: "We work alongside each company's own leaders. They bring deep knowledge of their field, and ScaleIQ brings direction, sales, investment and shared services."
      }
    ],
    approach_h: 'How ScaleIQ is led'
  },

  /* Our Companies: product cards */
  products: [
    {
      k: 'ogesone',
      n: 'OgesOne',
      full: 'The core suite',
      d: 'The core suite: a single platform managing upstream activities across drilling, production, maintenance, logistics, and safety. OgesOne brings cross-domain analytics together from geology, drilling, and production, and integrates with the enterprise systems and simulation software operators already run.',
      b: [
        'Digital Oilfield, Oilfield Services, Business Intelligence, and HSE in one platform',
        'Cross-domain analytics across geology, drilling, and production',
        'Modular architecture, deployed and scaled incrementally'
      ]
    },
    {
      k: 'wipa',
      n: 'WIPA',
      full: 'Well Intervention Planning & Analytics',
      d: 'Well Intervention Planning & Analytics. WIPA takes intervention opportunities from a spreadsheet exercise to a structured lifecycle: opportunities are captured and tracked from identification through execution, service units are planned and allocated across wells, and performance is reported back so the next round of planning starts smarter than the last.',
      b: [
        'Opportunity Register: every intervention tracked from identification to execution',
        'Service planning: unit allocation and utilization across wells and assets',
        'Reporting: non-productive time, utilization, and success rates in one view'
      ],
      flow: ['Identify', 'Register', 'Plan units', 'Execute', 'Report back']
    },
    {
      k: 'hvms',
      n: 'HVMS',
      full: 'Heavy Vehicle Management System',
      d: 'Heavy Vehicle Management System. HVMS gives fleet teams real-time tracking, data-driven dispatch and a clear view of cost per kilometer, so vehicles across many sites work as one fleet.',
      b: [
        'Real-time tracking and unified fleet dashboards',
        'Data-driven dispatch and asset allocation',
        'Per-kilometer cost intelligence and predictive maintenance'
      ]
    },
    {
      k: 'udbhav',
      n: 'AI-Dynamis',
      full: 'Enterprise AI innovation platform',
      d: "An enterprise AI innovation platform that turns a workforce's domain knowledge into a structured pipeline of AI-ready ideas. It combines a clear process, from idea to prototype, with a competitive hackathon-style format.",
      b: [
        'Structured intake, refinement, and stage-gated experimentation',
        'Standardized AI tooling shared across projects',
        'A competitive format built on a governed pipeline'
      ],
      flow: ['Intake', 'Refine', 'Stage gate', 'Prototype']
    }
  ],

  /* Whom We Serve: industry cards */
  serve: {
    'oil-gas': {
      d: 'Our companies build software that drilling, production, pipeline and refinery teams use every day, from the reservoir to the retail pump.',
      b: [
        'Upstream, midstream, downstream, and retail systems',
        'Public sector operators, drilling contractors, and service vendors',
        'Software already running in production, not pilots'
      ]
    },
    gccs: {
      d: 'We help global energy companies set up capability centers in India and staff them with people who already know energy work.',
      b: [
        'Design and launch of new capability centers',
        'Engineering, digital, data, and AI capability at scale',
        'Built to integrate with global operations, not sit apart from them'
      ]
    },
    energy: {
      d: 'For energy groups running oil, gas, power and new energy side by side, we connect the data so leaders can run the business as one.',
      b: [
        'Conventional, emerging, and new-model assets on one foundation',
        'Enterprise data integration across legacy and new systems',
        'A single operating view instead of several disconnected ones'
      ]
    },
    renewables: {
      d: 'For renewable operators and utilities, we connect generation, grid and customer systems so every team works from the same data.',
      b: [
        'Generation fleet management and asset performance',
        'Transmission and distribution network operations',
        'Customer-facing systems on the same digital foundation'
      ]
    },
    'energy-isvs': {
      d: 'For software companies selling into energy, we bring the field knowledge that gets a product deployed and trusted at real sites.',
      b: [
        'Deep energy domain context, not generic software expertise',
        'Product engineering built for asset-intensive environments',
        'Support from teams that understand the field, not just the spec'
      ]
    },
    'oil-service': {
      d: 'For oil service companies, we bring crews, fleets and jobs into one system, so work is planned, tracked and reported in one place.',
      b: [
        'Engineering, field, and technical service delivery',
        'Digital solutions built for demanding operating environments',
        'Efficiency gains without disrupting field operations'
      ]
    }
  },

  /* Whom We Serve: "Why teams choose to work with ScaleIQ" */
  serve_why: {
    h: 'Why energy companies choose ScaleIQ',
    lead: '',
    cards: [
      [
        'Energy knowledge from day one',
        'Our companies work only in energy. They already know the sites, the crews and the equipment, so the first meeting can start with your goals.'
      ],
      [
        'Proven delivery at scale',
        'Software engineers and energy specialists work as one team, so nothing gets lost between the field and the code.'
      ],
      [
        'Shaped around each client',
        'Projects are planned around the people, systems and targets you already have, so new technology fits into everyday work.'
      ]
    ],
    p: [
      "Energy companies don't have the luxury of a vendor that's still learning the industry. Downtime costs money and, in some cases, safety. ScaleIQ's portfolio companies already understand upstream, midstream, and downstream workflows, the compliance standards you operate under, and the systems you're likely already running.",
      "We also bring something most engineering vendors can't: a stake in getting it right beyond the contract. The same engineering standard we hold our own portfolio companies to is the standard applied to every engagement — there's no B-team held back for internal projects."
    ]
  },

  /* Our Services: service cards */
  services: {
    'application-development-management': {
      d: 'Energy operations depend on applications that run around the clock. Our companies build new ones, modernize existing ones and connect them to OT and IT systems.',
      b: ['New applications and modernization', 'Field mobility, integration and APIs', '24×7 run engineering']
    },
    'ai-enablement': {
      d: 'Our companies take AI from pilot to production, tie each model to a clear KPI and keep it accurate after go-live.',
      b: ['From pilot to production', 'Each model tied to a KPI', 'Monitoring and retraining after go-live']
    },
    'staff-augmentation': {
      d: 'Our specialists already know energy systems and work inside your team from the start.',
      b: ['Engineers, data and AI specialists', 'Oil and gas domain and process experts', 'Short-term, long-term or mixed teams']
    },
    'product-eng': {
      d: 'For software companies building energy products, our teams add engineering capacity and field knowledge, so new features reach customers smoothly.',
      b: ['Architecture, modules and prototypes', 'Data and AI features in the product', 'Modernization and testing']
    },
    'professional-services': {
      d: 'For software companies whose product must fit each client site: our teams implement, integrate and extend it, so customers go live sooner.',
      b: ['Implementation and rollout', 'Integration with SCADA, ERP and EAM', 'Data migration and product extensions']
    },
    'technical-consulting': {
      d: 'Our consultants plan architecture, integration and modernization in phases, so production continues while systems improve.',
      b: ['Architecture and integration strategy', 'Phased modernization roadmaps', 'Resilience and cyber risk reviews']
    }
  },

  /* Our Services: closing line */
  services_close: 'These results come from Oges, a ScaleIQ company. Tell us what you need, and we will bring in the people who have done it before.',

  /* Case study cards on inner pages: slug, then [label, summary] */
  cases: {
    'hvms-heavy-vehicle-management': [
      'Fleet & Field Operations',
      'A leading energy services company was managing a large, geographically distributed heavy vehicle fleet. Fleet decisions were largely reactive and cost control depended heavily on external rentals. The solution transformed fleet operations into a coordinated, data-driven function that scales with business demand.'
    ],
    'udbhav-ai-innovation-ecosystem': [
      'Innovation Ecosystems',
      'An oil and gas industry leader launched AI-Dynamis, an organization-wide AI hackathon designed as a mechanism to build an internal competitive innovation ecosystem and to use AI to achieve quick wins across their operations.'
    ],
    'well-intervention-planning-unit-utilization': [
      'Well Intervention',
      'Planning well intervention activities across multiple assets is often managed through manual coordination and fragmented spreadsheets. This solution introduces a structured digital planning workspace enabling smarter resource allocation.'
    ],
    'drilling-optimization-predictive-analytics': [
      'Drilling & Completions',
      'A leading operator was experiencing high non-productive time driven by unexpected equipment failures and sub-optimal drilling parameters. The solution converts high-volume, high-velocity drilling data into timely, actionable intelligence that prevents costly disruptions.'
    ],
    'ai-powered-risk-detection-hseq': [
      'Safety & Risk Intelligence',
      'Safety data across operations is often scattered across incident reports, observation logs, and field notes, making it difficult to identify risks before they escalate. This solution applies AI to process safety data at scale, enabling early risk detection.'
    ],
    'ai-reservoir-modelling': [
      'Reservoir & Subsurface',
      "Reservoir models were technically robust, but slow to build and disconnected from live operational data. ScaleIQ's AI-powered platform reduced modeling turnaround from 6 weeks to 3 days and achieved 95% production forecast accuracy."
    ],
    'upstream-command-control-center': [
      'Fleet & Field Operations',
      'A major upstream operator was managing operations across more than 50 geographically dispersed fields, each running its own systems and reporting formats. The solution transformed scattered operational data into a single, trusted decision layer.'
    ]
  },

  /* About (/about/overview): the whole page, in reading order */
  aboutStory: {
    hero: {
      k: 'About ScaleIQ',
      h: 'Specialist AI companies for energy, on one platform',
      p: 'ScaleIQ acquires AI and software companies that serve the energy industry and helps them grow. Energy companies can reach all of these specialists in one place.'
    },
    why: {
      k: 'Why ScaleIQ',
      h: 'Why ScaleIQ exists',
      sides: [
        [
          'Energy companies',
          'Energy companies now use AI in their daily operations. The best results come when it is built by specialists who know those operations.',
          '/img/about/energy-company.svg',
          'An energy site with tanks, process columns and a control building'
        ],
        [
          'Specialist companies',
          'Specialist companies understand these operations well. With wider reach, they can bring that knowledge to larger projects.',
          '/img/about/specialist-companies.svg',
          'Four separate specialist companies, each on its own site'
        ]
      ],
      close: ['ScaleIQ', 'brings the two together', '.']
    },
    model: {
      k: 'Our model',
      h: 'Acquire, federate, re-rate',
      p: 'The three steps each company follows, from joining the platform to taking on higher-value work.',
      btn: 'See what we look for',
      steps: [
        [
          'Acquire',
          'ScaleIQ acquires energy AI and software companies with a proven business and room to grow.',
          ['Profitable', 'Domain-focused', 'Ready to scale'],
          'acquire'
        ],
        [
          'Federate',
          'Each company continues the work it is known for and reaches larger clients through a shared sales team.',
          ['Own specialty', 'One sales team', 'Shared governance'],
          'connect'
        ],
        [
          'Re-rate',
          'With investment and wider reach, each company takes on more complex, higher-value AI work.',
          ['High-complexity AI', 'Delivered as software', 'Higher value'],
          'grow'
        ]
      ]
    },
    sides: {
      k: 'Who we work with',
      h: 'How we bring them together',
      tabs: [
        {
          id: 'e',
          k: 'For energy companies',
          sub: 'Energy companies with complex problems',
          who: 'Companies that run energy operations, or the technology behind them: oil and gas operators, refining and downstream companies, renewable energy companies, utilities, and energy majors with their global capability centers.',
          gap: 'Complex projects often need several specialists, each with a separate team and contract.',
          brings: [
            ['Specialists', 'Teams that already deliver projects for energy companies.'],
            ['One contact', 'One conversation reaches every company on the platform.'],
            ['Scale', 'For larger projects, companies can combine their teams and work as one.']
          ],
          start: 'Tell us the problem. We bring in the company best placed to solve it, or several together.',
          cta: ['Bring us a problem', '/contact']
        },
        {
          id: 'f',
          k: 'For founders',
          sub: 'Specialist energy AI companies',
          who: 'Founders of AI and software companies that serve the energy industry.',
          gap: 'Reaching larger clients and building new AI products take years and a large investment.',
          brings: [
            ['Sell more', 'A shared sales team opens doors to larger clients and tenders.'],
            ['Sell new', 'Investment turns domain knowledge into new AI products.'],
            ['Deliver for less', 'AI in day-to-day delivery lowers the cost of each project.']
          ],
          start: "Your expertise and ScaleIQ's reach, working as one.",
          cta: ['Start a confidential conversation', '/contact/founders']
        }
      ]
    },
    principles: {
      k: 'How we invest',
      h: 'What we look for',
      items: [
        ['Profitability', 'Healthy earnings from an established client base.'],
        ['Domain strength', 'Deep expertise in one part of the energy industry.'],
        ['Delivery', 'A record of delivering complex projects for energy companies.'],
        ['Fit', 'A strong addition to what the platform already offers.']
      ]
    },
    proof: {
      k: 'The platform today',
      h: 'ScaleIQ in numbers',
      nums: [
        [SITE.years, 'Years of combined leadership experience in energy'],
        ['378', 'Projects delivered'],
        ['171', 'Customers in energy and related industries']
      ]
    },
    lead: {
      h: 'Led by people from the energy industry',
      p: 'Our leadership team has spent decades in energy and energy technology.',
      cta: ['Meet our leadership', '/about/leadership'],
      cta2: ["Read the founder's note", '/about/founders-note']
    }
  }
};
