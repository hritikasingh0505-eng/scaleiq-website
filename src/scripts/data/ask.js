/* Ask ScaleIQ (the box in the homepage hero): every question it can answer, and the page each one opens.
   This file is the one place to edit. A readable copy of the rules is in docs/content/ask-scaleiq.md.

   How a typed question finds its page:
   - Each topic below has PHRASES (worth 3 points when the question contains them) and WORDS (1 point each).
     Words match singular and plural alike: 'company' also matches 'companies'.
   - The topic with the most points wins; on a tie, the topic higher in this list wins.
   - No points at all: the box says it couldn't find a page and offers the contact page.
   QUESTIONS are the prepared questions for that topic. They are used for testing and for the docs table. */
const SX_ASK_TOPICS = [
  { page: '/contact/investors', name: 'For Investors',
    phrases: ['invest in scaleiq', 'investing in scaleiq', 'funding scaleiq', 'raise capital', 'limited partner'],
    words: ['investor', 'lp', 'fundraise', 'fundraising'],
    questions: ['How can I invest in ScaleIQ?'] },
  { page: '/contact/partners', name: 'For Partners',
    phrases: ['partner with scaleiq', 'partner with you', 'become a partner'],
    words: ['partnership', 'reseller', 'alliance', 'partner'],
    questions: ['How can my company partner with ScaleIQ?'] },
  { page: '/contact/founders', name: 'For Founders',
    phrases: ['how do i become', 'become a scaleiq', 'become a portfolio', 'join scaleiq', 'want to join', 'sell my company', 'acquire my company', 'how long does', 'how long will', 'process take', 'i am a founder', "i'm a founder"],
    words: ['sell', 'selling', 'process', 'apply'],
    questions: ['How do I become a ScaleIQ portfolio company?', 'How long does the process take?'] },
  { page: '/about/impact', name: 'Impact & Growth',
    phrases: ['after joining', 'what happens after', 'what do i get', 'what do companies get', 'business development'],
    words: ['receive', 'benefit', 'impact', 'growth', 'support', 'resource', 'capital', 'scale'],
    questions: ['What do portfolio companies receive after joining?'] },
  { page: '/about/founders-note', name: "Founder's Note",
    phrases: ['who started', 'who founded', "scaleiq's founder", 'the founder', 'founders note', "founder's note"],
    words: ['founder', 'ceo'],
    questions: ["Tell me about ScaleIQ's founder"] },
  { page: '/about/leadership', name: 'Leadership',
    phrases: ['management team', 'who runs', 'leadership team'],
    words: ['leadership', 'leader', 'management', 'director', 'board'],
    questions: ["Who's on ScaleIQ's leadership team?"] },
  { page: '/about/join-us', name: 'Join Us',
    phrases: ['work at', 'work for', 'join the team', 'open roles', "what's it like to work", 'work environment'],
    words: ['career', 'job', 'hiring', 'role', 'vacancy', 'internship', 'culture', 'recruit'],
    questions: ['Is ScaleIQ hiring?'] },
  { page: '/about/companies', name: 'Our Companies',
    phrases: ['how many', 'number of companies', 'look for', 'look at', 'what kind of companies', 'does scaleiq acquire', 'only acquire', 'majority stake', 'how much equity', 'keep their', 'own name'],
    words: ['portfolio', 'company', 'own', 'owned', 'stake', 'equity', 'ownership', 'criteria', 'qualify', 'oges', 'wipa', 'hvms', 'udbhav', 'dynamics', 'dynamis', 'brand', 'independent'],
    questions: ['How many portfolio companies does ScaleIQ have?', 'What does ScaleIQ look for in a portfolio company?', 'Does ScaleIQ only acquire technology companies?',
      'Does ScaleIQ take a majority stake?', 'Do companies keep their own name?', 'Tell me about Oges', 'What companies are in your portfolio?'] },
  { page: '/services', name: 'Our Services',
    phrases: ['what services', 'operations offer', 'what can you do'],
    words: ['service', 'offer', 'offering'],
    questions: ['What services does ScaleIQ offer?'] },
  { page: '/serve', name: 'Whom We Serve',
    phrases: ['build software', 'digital partner', 'engineering partner', 'ai partner', 'ai services', 'who do you work with', 'energy company'],
    words: ['serve', 'client', 'customer', 'sector', 'industry', 'oil', 'gas', 'renewable', 'utility', 'utilities', 'power', 'software'],
    questions: ['Can ScaleIQ build software for my energy company?', 'Which energy sectors does ScaleIQ work in?'] },
  { page: '/resources/case-studies', name: 'Case Studies',
    phrases: ['case study', 'case studies', 'examples of your work', 'past projects'],
    words: ['case', 'example', 'result', 'project', 'proof'],
    questions: ['Can I see examples of your work?'] },
  { page: '/resources/blogs', name: 'Blogs',
    phrases: [],
    words: ['blog', 'article', 'insight', 'news', 'read'],
    questions: ['Does ScaleIQ have a blog?'] },
  { page: '/about/overview', name: 'About',
    phrases: ['who is scaleiq', 'what is scaleiq', 'tell me about scaleiq', 'what does scaleiq do', 'business model', 'make money', 'investment approach', 'investment policy',
      'how does scaleiq invest', 'how we grow', 'work together', 'scaleiq universe'],
    words: ['about', 'invest', 'investment', 'strategy', 'model', 'federate', 'universe', 'mission', 'vision', 'history'],
    questions: ['What does ScaleIQ do?', "What's ScaleIQ's investment approach?", 'How do ScaleIQ companies work together?', 'How does ScaleIQ make money?'] },
  { page: '/contact', name: 'Contact Us',
    phrases: ['get in touch', 'talk to someone', 'where is scaleiq', 'where are you'],
    words: ['contact', 'email', 'phone', 'call', 'address', 'office', 'located', 'location', 'based', 'meeting'],
    questions: ['How do I contact ScaleIQ?', 'Where is ScaleIQ based?'] }
];

/* The questions the box types by itself follow the hero story: each stage starts at a share of the hero's scroll
   (0 = top, 1 = the end) and matches what the city animation is showing at that moment. */
const SX_ASK_STAGES = [
  { from: 0,   about: 'the energy market',               questions: ['What does ScaleIQ do?', 'Which energy sectors does ScaleIQ work in?'] },
  { from: .06, about: 'the scans: what each company is', questions: ['What does ScaleIQ look for in a company?', 'Does ScaleIQ only acquire technology companies?'] },
  { from: .38, about: 'the shortlist',                   questions: ['How do I become a ScaleIQ portfolio company?', 'How long does the process take?'] },
  { from: .53, about: 'the chosen companies',            questions: ['Does ScaleIQ take a majority stake?', 'Do companies keep their own name?'] },
  { from: .62, about: 'the group linking up',            questions: ['What do portfolio companies receive after joining?', 'How do ScaleIQ companies work together?', 'How many portfolio companies does ScaleIQ have?'] }
];

/* the page for a typed question, or null */
function sxAskRoute(text) {
  const t = ' ' + String(text).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9&' ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const words = new Set(); t.trim().split(' ').forEach(w => { w = w.replace(/'s$/, ''); words.add(w); if (/ies$/.test(w)) words.add(w.slice(0, -3) + 'y'); else if (/[^s]s$/.test(w)) words.add(w.slice(0, -1)); });
  let best = null, top = 0;
  const has = p => new RegExp("(^| )" + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "('s)?( |$)").test(t.trim());   // a whole phrase, not part of a word
  SX_ASK_TOPICS.forEach(tp => { const pts = tp.phrases.reduce((s, p) => s + (has(p) ? 3 : 0), 0) + tp.words.reduce((s, w) => s + (words.has(w) ? 1 : 0), 0);
    if (pts > top) { top = pts; best = tp; } });
  return best ? best.page : null;
}
