/* Homepage: "Where would you like to start?" and the Energy Leaders page (from the hero journey mockup, branch hritika_portfolio-hero-mockup).
   Under the hero, two paths. "Technology Innovators" keeps the homepage sections that were already there.
   "Energy Leaders" swaps them for the client page: its own hero with the connected-ecosystem visual (engines/eco-hero.js),
   then numbers, challenges, ways to engage, case results, segments, how we work, why ScaleIQ and a closing call.
   Everything is built from the site's own classes (sec-head, eyebrow, lead, stats4, cards sm / card, quote, lead-box, btn);
   only the path cards, the challenge picker, the case figures and the visual band have their own styles (styles/client-home.css).
   Copy: "ScaleIQ homepage content strategy and copy" (premium pass, 10 Dec 2026); figures only from published case studies. */
(function () {
  const A = '<span class="arrow"></span>', pad = i => String(i + 1).padStart(2, '0');
  const head = (h, lead) => `<div class="sec-head"><div><h2 class="rv">${h}</h2></div>${lead ? `<p class="lead rv">${lead}</p>` : ''}</div>`;
  const card = (t, d, i) => `<div class="tilt rv"><article class="card"><span class="num">${pad(i)}</span><h3>${t}</h3><p>${d}</p></article></div>`;
  const sec = (inner, cls = '', id = '') => `<section class="cl-sec cl-hide${cls ? ' ' + cls : ''}" data-scene="page"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`;

  const CH = [
    ['Fragmented data', 'Each asset reports in its own systems and formats, so decisions rest on delayed reports.', 'A unified data layer with real-time dashboards across assets.', 'One trusted view of operations and faster decisions.', 'Upstream Command & Control'],
    ['Manual workflows', 'Planning and engineering depend on spreadsheets and a few experienced people.', 'Digital workflows and engineering platforms.', 'Fewer errors, faster planning and knowledge that stays in the system.', 'Completion String Design'],
    ['Late detection', 'Equipment failures and drilling problems surface only after they cost production.', 'Predictive analytics and real-time alerts on operational data.', 'Less non-productive time and lower operating cost.', 'Drilling Optimization'],
    ['AI that stalls at pilot', 'Models are tested, but not trusted, measured or scaled.', 'Production AI tied to KPIs, then monitored and retrained.', 'AI that operators rely on and leaders can measure.', 'AI Reservoir Modeling'],
    ['High-risk modernization', 'Core systems are aging, and every change carries production risk.', 'Phased modernization and integration, with 24×7 support.', 'Modern systems, with production protected throughout.', ''],
    ['Specialist capacity', 'Specialist energy and digital skills take months to hire.', 'Embedded specialists, or a capability center in India.', 'Programs delivered on schedule.', '']];
  const CASES = [
    ['AI Reservoir Modeling', 'Reservoir models were slow to build and disconnected from live field data.', 'An AI platform that automates modeling and runs on live data.', [['6 weeks → 3 days', 'modeling cycle'], ['95%', 'forecast accuracy']]],
    ['Drilling Optimization', 'High non-productive time from equipment failures and suboptimal drilling parameters.', 'Predictive analytics with real-time alerts for engineers and rig crews.', [['35%', 'less non-productive time'], ['20%', 'higher rate of penetration'], ['$5M', 'annual savings']]],
    ['Upstream Command & Control', 'More than 50 fields, each with its own systems and reporting formats.', 'A unified data architecture and real-time dashboards for leadership.', [['50+', 'fields in one live view'], ['40%', 'faster decisions'], ['25%*', 'less unplanned downtime']]],
    ['Fleet Management (HVMS)', 'A large heavy vehicle fleet run on reactive decisions and costly rentals.', 'Real-time tracking, data-driven dispatch and per-kilometer cost visibility.', [['30%', 'lower cost per km'], ['35%', 'higher fleet utilization']]]];

  window.sxFork = () => `<section class="cl-fork" id="start" data-scene="page"><div class="wrap">
    ${head('Where would you <em class="gold-t">like to start?</em>')}
    <div class="cl-paths">
      <button type="button" class="cl-path rv" data-side="founders" aria-pressed="false"><span class="cl-path-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3"/></svg></span><span class="cl-path-tx"><b>Technology Innovators</b><small>I build energy technology</small></span>${A}</button>
      <button type="button" class="cl-path rv" data-side="clients" aria-pressed="false"><span class="cl-path-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3 7.5 21M12 3l4.5 18M9 15h6M10.2 10h3.6M5 21h14"/></svg></span><span class="cl-path-tx"><b>Energy Leaders</b><small>I run an energy business</small></span>${A}</button>
    </div></div></section>`;

  window.sxClient = () => `
  <section class="cl-sec cl-hide cl-hero" id="energy-leaders" data-scene="none" aria-labelledby="cl-h"><div class="wrap cl-hero-grid">
    <div><span class="eyebrow">For energy leaders</span><h2 id="cl-h"><span class="ln">Energy runs on hard problems.</span> <span class="ln"><em class="gold-t">We bring the specialists who solve them.</em></span></h2></div>
    <div><p class="lead">ScaleIQ companies build software, AI and engineering teams for energy operations, from drilling and production to fleets and safety, with results proven in live operations, not demos.</p>
      <div class="phero-btns"><a class="btn btn-gold" href="#/contact">Discuss your challenge ${A}</a><a class="btn btn-line" href="#/resources/case-studies">See results from live operations ${A}</a></div></div>
  </div><div class="cl-eco" aria-hidden="true"><canvas></canvas></div>
  <p class="sx-vh">A connected technology ecosystem: a glass intelligence core linked by gold pathways to an engineering rotor, a data dashboard, layered software infrastructure and an AI model surface.</p></section>
  ${sec(`<div class="stats4 cl-stats">${[['715+', 'Energy technology experts across the group'], ['378+', 'Projects delivered'], ['171+', 'Customers in energy and related industries'], ['17', 'Published case studies with measured results']].map(([n, t]) => `<div class="rv"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div>`, 'cl-num')}
  ${sec(`${head('Where does your operation <em class="gold-t">lose its hours?</em>', 'Most engagements begin with one of these challenges. Each costs production time, margin or safety, and each has a proven route to a measurable outcome.')}
    <div class="cl-pick rv">${CH.map(([t, c, b, o, e], i) => `<button type="button" class="cl-pk${i ? '' : ' on'}" data-i="${i}" style="grid-row:${i + 1}" aria-controls="cl-pp${i}" aria-expanded="${!i}"><span>${pad(i)}</span><b>${t}</b></button>
      <div class="cl-pp${i ? '' : ' on'}" id="cl-pp${i}" data-i="${i}" role="region" aria-label="${t}"><span class="cl-pn">${pad(i)} / 06</span><h3>${t}</h3><p class="cl-pc">${c}</p>
        <div class="cl-p2"><div><i>What we build</i><p>${b}</p></div><div><i>The outcome</i><p>${o}</p></div></div>
        ${e ? `<a class="cl-pe" href="#/resources/case-studies"><i>Evidence</i><span>${e} →</span></a>` : ''}</div>`).join('')}</div>
    <div class="cl-more"><a class="btn btn-line" href="#/resources/case-studies">See the case studies ${A}</a></div>`, 'cl-ch')}
  ${sec(`${head('One partner, <em class="gold-t">three ways to engage</em>', 'Choose the model that fits the program: an engineering team, a proven platform, or specialists inside your organization.')}
    <div class="cards sm">${[['Engineering services', 'Application development and management, AI enablement, product engineering, professional services and technical consulting, built for energy.'],
      ['Products and platforms', 'OgesOne for upstream operations, WIPA for well intervention planning, HVMS for heavy vehicle fleets and Udbhav for enterprise AI innovation. Proven platforms, deployed in modules.'],
      ['Specialist teams and GCCs', 'Engineers, data and AI specialists and domain experts who contribute from the first week, or a capability center in India, designed, established and run with you.']].map(([t, d], i) => card(t, d, i)).join('')}</div>
    <div class="cl-more"><a class="btn btn-line" href="#/services">Explore our services ${A}</a></div>`)}
  ${sec(`${head('Six weeks of modeling, <em class="gold-t">now three days</em>', 'That result, and the others below, come from published case studies delivered by Oges, a ScaleIQ company.')}
    <div class="cards sm cl-cases">${CASES.map(([t, c, w, f], i) => `<div class="tilt rv"><article class="card"><span class="num">${pad(i)}</span><h3>${t}</h3>
      <p><i>Challenge</i>${c}</p><p><i>What was built</i>${w}</p><div class="cl-fig">${f.map(([n, l]) => `<div><strong>${n}</strong><small>${l}</small></div>`).join('')}</div></article></div>`).join('')}</div>
    <p class="cl-note">* To be confirmed by ScaleIQ: the site shows both 25% and 15% for this result.</p>
    <div class="cl-more"><a class="btn btn-gold" href="#/resources/case-studies">See all 17 case studies ${A}</a></div>`)}
  ${sec(`${head('Built for <em class="gold-t">your part of energy</em>', 'Each segment runs on different assets, regulations and systems. Our companies already work inside them.')}
    <div class="cards sm">${[['Oil &amp; Gas', 'Software from reservoir to retail, already running in live operations.'], ['Oil Service Companies', 'Crews, fleets and jobs planned, tracked and reported in one system.'], ['Diversified Energy Companies', 'Oil, gas, power and new energy on one data foundation.'],
      ['Renewables, Power &amp; Utilities', 'Generation, grid and customer systems working from the same data.'], ['Energy Software Companies', 'Field knowledge that gets products deployed and trusted at real sites.'], ['Global Capability Centers', 'Energy capability centers in India, established and run as part of global operations.']].map(([t, d], i) => card(t, d, i)).join('')}</div>
    <div class="cl-more"><a class="btn btn-line" href="#/serve">Explore the industries we serve ${A}</a></div>`)}
  ${sec(`${head('From first conversation to <em class="gold-t">a system in production</em>', 'Every engagement is planned around your operations, so new systems go live without putting production at risk.')}
    <div class="cards sm">${[['Understand', 'We work with the people who run the operation and agree how success will be measured.'], ['Design', 'We map your systems and data, and plan the work in phases.'], ['Build and integrate', 'The ScaleIQ company best suited to the work builds it and connects it to the systems you already run.'], ['Operate and improve', 'We support live systems, keep models accurate and extend what works.']].map(([t, d], i) => card(t, d, i)).join('')}</div>
    <p class="cl-note">Steps to be confirmed by the ScaleIQ delivery team.</p>`)}
  ${sec(`${head('Why one call reaches <em class="gold-t">a group of energy specialists</em>', 'You work with one partner. Behind it are specialist energy-technology companies, each focused on the work it knows best.')}
    <div class="cards sm">${[['Energy knowledge from the start', 'Our teams have delivered for drilling, production, pipelines, plants and fleets, so the fundamentals never need explaining.'], ['Capacity that grows with the program', 'When a program needs new expertise, another company in the group provides it, under the same partnership.'], ['A stake beyond the contract', 'Client programs are held to the same engineering standard as the group’s own products.']].map(([t, d], i) => card(t, d, i)).join('')}</div>
    <div class="quote rv cl-quote"><blockquote>ScaleIQ Oges helped bring structure and visibility to complex operational workflows that were earlier managed through fragmented processes.</blockquote><cite>VP Digital, National Energy Company</cite></div>
    <p class="lead cl-lines">Led by people from inside energy, with more than 250 years of combined leadership experience. <a href="#/about/leadership">Meet our leadership →</a></p>`)}
  ${sec(`<div class="lead-box rv"><h2>Bring us the challenge. <em class="gold-t">We bring the specialists.</em></h2>
    <p class="lead">Tell us what is holding your operation back. A specialist who knows your segment will respond with a proposed first step, from a single expert to a full program.</p>
    <ol class="cl-next"><li>Share your challenge.</li><li>Speak with a specialist from your segment.</li><li>Receive a proposed first step and scope.</li></ol>
    <a class="btn btn-gold" href="#/contact">Discuss your challenge ${A}</a><p class="cl-small"><a href="#/contact/founders">Founders and investors: start here →</a></p></div>`, 'lead-box-sec')}`;

  // the choice, the swap of sections, the challenge picker and the visual; returns the clean-up for the next page
  window.sxClientInit = () => {
    const fork = document.getElementById('start'); if (!fork) return () => {};
    const view = fork.parentElement, after = [...view.children].slice([...view.children].indexOf(fork) + 1);
    const ours = after.filter(s => s.classList.contains('cl-sec')), theirs = after.filter(s => !s.classList.contains('cl-sec'));
    const btns = [...fork.querySelectorAll('.cl-path')], eco = view.querySelector('.cl-eco canvas'), hero = view.querySelector('#energy-leaders');
    let mounted = false;
    const set = (side, go) => {
      const cl = side === 'clients';
      theirs.forEach(s => s.classList.toggle('cl-hide', cl)); ours.forEach(s => s.classList.toggle('cl-hide', !cl));
      btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
      fork.dataset.side = side; try { sessionStorage.setItem('sx-side', side); } catch (e) {}
      if (cl && !mounted && eco && window.ECOHERO && window.THREE) { mounted = true;
        ECOHERO.mount(eco, hero, () => { const r = eco.getBoundingClientRect(); return !hero.classList.contains('cl-hide') && r.bottom > 0 && r.top < innerHeight; }); }
      dispatchEvent(new Event('resize')); if (window.ScrollTrigger) ScrollTrigger.refresh();
      if (go) { const to = cl ? hero : theirs[0]; if (to) to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    };
    const onPath = e => set(e.currentTarget.dataset.side, true);
    btns.forEach(b => b.addEventListener('click', onPath));
    let saved = null; try { saved = sessionStorage.getItem('sx-side'); } catch (e) {}
    if (saved === 'clients') set('clients', false);
    // challenges: hovering, focusing or clicking one shows its answer; the last one picked stays
    const pick = e => { const b = e.target.closest && e.target.closest('.cl-pk'); if (!b || b.classList.contains('on')) return; const box = b.closest('.cl-pick');
      box.querySelectorAll('.cl-pk').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-expanded', String(on)); });
      box.querySelectorAll('.cl-pp').forEach(p => p.classList.toggle('on', p.dataset.i === b.dataset.i)); };
    const box = view.querySelector('.cl-pick'); ['pointerover', 'focusin', 'click'].forEach(t => box && box.addEventListener(t, pick));
    return () => { btns.forEach(b => b.removeEventListener('click', onPath)); };
  };
})();
