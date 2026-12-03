/* Linked circles: three to five points joined by one double line that weaves past them.
   Runs across on wide screens and down on small ones. Styles are in redesign.css under .lkc. */
(() => {
const f = n => +n.toFixed(1);
// n: circles, r: inner line, R: outer line, b: number badge, d: disc
function layout(n, r, R, b, d, tall) { const S = r + R, long = (n - 1) * S + 2 * R + 6, across = 2 * R + b + 6, flip = tall ? 0 : 1, W = tall ? across : long, H = tall ? long : across;
  const at = (i, rad, deg) => { const a = deg * Math.PI / 180, x = R + 3 + i * S + rad * Math.cos(a), y = R + 3 + rad * Math.sin(a); return tall ? [f(y), f(x)] : [f(x), f(y)]; };
  const arc = (rad, big, turn, to) => `A${rad} ${rad} 0 ${big} ${turn ? flip : 1 - flip} ${to.join(' ')}`;
  // each line switches between the inner and outer ring at every circle, and closes round the last one
  const up = n % 2, end = up ? [140, 90] : [220, 270];
  const weave = (first, deg) => { const rad = i => (i % 2 ? r + R - first : first), last = rad(n - 1), a = at(0, first, deg), z = at(n - 1, last, last === r ? end[0] : end[1]); let p = `M${a.join(' ')}` + arc(first, 1, 1, at(0, first, 0));
    for (let i = 1; i < n - 1; i++) p += arc(rad(i), 0, i % 2 === 0, at(i, rad(i), 0)); return [p + arc(last, 1, up, z), a, z]; };
  const A = weave(r, 40), B = weave(R, 90), dot = p => `<circle class="lkc-dot" cx="${p[0]}" cy="${p[1]}" r="${f(b * .19)}"/>`;
  let s = [A, B].map(l => `<path class="lkc-line" pathLength="1" d="${l[0]}"/>`).join('') + dot(A[1]) + dot(A[2]) + (up ? '' : dot(B[2]));
  for (let i = 0; i < n; i++) { const [x, y] = at(i, R, 90); s += `<circle cx="${x}" cy="${y}" r="${b}" fill="#D8B25A"/><text x="${x}" y="${f(y + b * .29)}" font-size="${f(b * .78)}" text-anchor="middle">0${i + 1}</text>`; }
  return { svg: `<svg class="lkc-${tall ? 'tall' : 'wide'}" viewBox="0 0 ${f(W)} ${f(H)}" aria-hidden="true">${s}</svg>`,
    pos: i => { const p = at(i, 0, 0); return [p[0] / W, p[1] / H, 2 * d / W].map(v => f(v * 1000) / 10 + '%'); } }; }

const WIDE = { 3: [190, 226, 32, 175], 4: [186, 214, 28, 177], 5: [185, 202, 26, 177] };
const html = (cards, esc) => { const n = cards.length, wide = layout(n, ...WIDE[n], false), tall = layout(n, 137, 157, 20, 127, true);
  return `<div class="lkc-row"><div class="lkc${n > 3 ? ' lkc-more' : ''}${n > 4 ? ' lkc-five' : ''}">${wide.svg}${tall.svg}<ol>${cards.map((c, i) => { const w = wide.pos(i), t = tall.pos(i);
    return `<li style="--x:${w[0]};--y:${w[1]};--w:${w[2]};--tx:${t[0]};--ty:${t[1]};--tw:${t[2]}"><h3>${esc(c.t)}</h3><p>${esc(c.short || c.d)}</p></li>`; }).join('')}</ol></div></div>`; };
// the lines draw themselves once, when the circles come on screen
function mount(root) { const w = (root || document).querySelector('.lkc'); if (!w || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  w.classList.add('lkc-wait');
  const io = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) { w.classList.remove('lkc-wait'); io.disconnect(); } }, { threshold: .2 }); io.observe(w); }
window.SUPRINGS = { html, mount };
})();
