/* Oil & Gas page: the value chain as four plain floating plates, upstream at the bottom and retail at the top.
   Styles and timing are in redesign.css under .ogp. */
(() => {
// half width, half depth, thickness and spacing of the plates
const W = 212, H = 85, D = 24, GAP = 100, VB = [-220, -395, 440, 560];
// top (back to front), left side, right side; upstream first
const COLORS = [['#2B4567', '#1B3150', '#14273F', '#081220'], ['#E6C97F', '#D8B25A', '#C49C42', '#96742B'], ['#F6EDD6', '#EBDDB9', '#DCCB9F', '#BAA672'], ['#FFFFFF', '#F7F4EC', '#E6E0D2', '#CBC1AA']];
const FACE = `0,${-H} ${W},0 0,${H} ${-W},0`;

const plate = ([t1, t2, l, r], i) => `<g transform="translate(0 ${-i * GAP})"><g class="ogp-plate" style="--k:${i}"><linearGradient id="ogp-t${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t1}"/><stop offset="1" stop-color="${t2}"/></linearGradient>
<polygon points="${-W},0 0,${H} 0,${H + D} ${-W},${D}" fill="${l}"/><polygon points="${W},0 0,${H} 0,${H + D} ${W},${D}" fill="${r}"/><polygon points="${FACE}" fill="url(#ogp-t${i})"/>
${i < 3 ? `<g clip-path="url(#ogp-face)"><polygon points="${FACE}" transform="translate(0 -8) scale(.86)" fill="#0A1726" opacity="${i ? .2 : .5}" filter="url(#ogp-blur)"/></g>` : ''}<polyline points="${-W},0 0,${H} ${W},0" fill="none" stroke="#fff" stroke-opacity="${i ? .75 : .3}" stroke-width="1.2"/></g></g>`;
const draw = () => `<svg viewBox="${VB.join(' ')}" aria-hidden="true"><defs><clipPath id="ogp-face"><polygon points="${FACE}"/></clipPath><filter id="ogp-blur" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="12"/></filter></defs><polygon points="${FACE}" transform="translate(0 48) scale(.92)" fill="#0A1726" opacity=".28" filter="url(#ogp-blur)"/>${COLORS.map(plate).join('')}</svg>`;

// where each plate's right corner sits, so its text can line up with it
const level = i => ((D / 2 - i * GAP - VB[1]) / VB[3] * 100).toFixed(2) + '%';
const html = (tabs, esc) => `<div class="ogp"><div class="ogp-pic">${draw()}</div><ol class="ogp-txt" reversed>${tabs.map((t, i) => `<li style="--y:${level(i)};--c:${COLORS[i][2]}"><div><h2>${esc(t.t)}</h2><p>${esc(t.title.split(': ')[1])}</p></div><ul>${t.short.map(b => `<li>${esc(b)}</li>`).join('')}</ul></li>`).reverse().join('')}</ol></div>`;

// the plates start close together and separate once, when they come on screen
function mount(root) { const w = (root || document).querySelector('.ogp'); if (!w || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  w.classList.add('ogp-wait');
  const io = new IntersectionObserver(es => { if (es[es.length - 1].intersectionRatio >= .3) { w.classList.remove('ogp-wait'); io.disconnect(); } }, { threshold: [0, .3] }); io.observe(w.querySelector('.ogp-pic')); }
window.OGPLATES = { html, mount };
})();
