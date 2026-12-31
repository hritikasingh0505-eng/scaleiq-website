/* ScaleIQ in numbers · Leadership · People & Culture: the last section of the homepage, on light grey.
   Top: three numbers in a row. Each digit runs once through 0 to 9 and stops on its own value, left to right, faint at the start and solid
   when it stops. It plays when the numbers come into view and again after a rest. Reduced motion: the numbers simply stand there.
   Below: two cards of equal size, each with a name, one line, a short text and a button. */
const SXLEAD = [
  { k: 'Leadership', h: 'Led by people from inside energy', p: 'Our leaders have spent their careers in energy and energy technology. They bring that experience to every company on the platform.', cta: ['Meet our leadership', '/about/leadership/'] },
  { k: 'People &amp; Culture', h: 'Specialist teams on one platform', p: 'People work in focused teams and can call on experts across the platform.', cta: ['Read about our culture', '/about/join-us/'] }
];
const SXLEAD_STATS = [[SITE.years, 'Years of combined leadership experience in energy'], [SITE.projects, 'Projects delivered'], [SITE.customers, 'Customers in energy and related industries']];
const sxLeadAt = k => `translateY(${(-k * 1.24).toFixed(2)}em)`;          // 1.24em = height of one digit in hero.css
const sxLeadStats = () => { const strip = [...'01234567890123456789'].map(d => `<b>${d}</b>`).join('');
  return `<section class="sx lpn" id="leaders" data-scene="none" aria-label="ScaleIQ in numbers, leadership, and people and culture">
  <div class="lpn-in">
    <ul class="lpn-row">${SXLEAD_STATS.map(s => `<li><span class="sxn-sr">${s[0]}+</span><span class="lpn-num" aria-hidden="true">${[...s[0]].map(d => `<span class="lpn-d" data-d="${d}"><i style="transform:${sxLeadAt(+d)}">${strip}</i></span>`).join('')}<span class="lpn-plus">+</span></span><span class="lpn-lbl">${s[1]}</span></li>`).join('')}</ul>
    <div class="lpn-cards">${SXLEAD.map(d => `<article class="lpn-card"><h2>${d.k}</h2><h3>${d.h}</h3><p>${d.p}</p><a class="btn btn-lt" href="${d.cta[1]}">${d.cta[0]} <span class="arrow"></span></a></article>`).join('')}</div>
  </div>
</section>`; };
function sxLeadInit() {
  const row = document.querySelector('#leaders .lpn-row');
  if (!row || !row.animate || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const ROLL = 1500, STEP = 420, NEXT = 260, REST = 5000;                 // one digit's roll · digit to digit · number to number · rest before it plays again
  let timer = 0, anims = [], onScreen = false;
  const stop = () => { clearTimeout(timer); anims.forEach(a => a.cancel()); anims = []; };
  const play = first => {
    stop(); const from = first ? 0 : 1;
    row.querySelectorAll('li').forEach((li, n) => {
      const opt = (k, easing = 'linear') => ({ duration: ROLL + k * 120, delay: n * NEXT + k * STEP, fill: first ? 'backwards' : 'none', easing });
      li.querySelectorAll('.lpn-d').forEach((d, k) => { const v = +d.dataset.d;
        anims.push(d.firstChild.animate([{ transform: sxLeadAt(v) }, { transform: sxLeadAt(v + 10) }], opt(k, 'cubic-bezier(.3, .1, .2, 1)')),
          d.animate([{ opacity: from, offset: 0 }, { opacity: .12, offset: .16 }, { opacity: .3, offset: .5 }, { opacity: 1, offset: 1 }], opt(k))); });
      anims.push(li.querySelector('.lpn-plus').animate([{ opacity: from }, { opacity: .08, offset: .2 }, { opacity: 1 }], opt(3)));
    });
    timer = setTimeout(() => play(false), ROLL + 360 + 3 * STEP + 2 * NEXT + REST);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting === onScreen) return; onScreen = e.isIntersecting; if (onScreen) play(true); else stop(); }), { threshold: .25 });
  io.observe(row);
  return () => { io.disconnect(); stop(); };
}
