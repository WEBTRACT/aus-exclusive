// Search and category tabs
let cat = 'All';
const find = document.getElementById('find');
function show() {
  const q = find.value.trim().toLowerCase();
  let n = 0;
  document.querySelectorAll('.grid article').forEach(a => {
    a.hidden = !((cat === 'All' || a.dataset.cat === cat) && a.dataset.text.includes(q));
    if (!a.hidden) n++;
  });
  if (document.querySelector('.grid article')) document.getElementById('none').textContent = n ? '' : 'Nothing found. Try another word.';
}
find.addEventListener('input', show);
// Open the category chosen in the menu
const chosen = new URLSearchParams(location.search).get('cat');
if (chosen && [...document.querySelectorAll('[data-tab]')].some(b => b.dataset.tab === chosen)) {
  cat = chosen;
  document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === cat));
  show();
}
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  cat = b.dataset.tab;
  document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b));
  show();
});

// Photo slider: turns every 4 seconds
const sl = document.getElementById('sl');
if (sl) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = sl.children.length;
  const at = () => Math.round(sl.scrollLeft / sl.clientWidth);
  const go = n => sl.scrollTo({ left: ((n + count) % count) * sl.clientWidth, behavior: calm ? 'auto' : 'smooth' });
  document.querySelectorAll('[data-step]').forEach(b => b.onclick = () => go(at() + +b.dataset.step));
  document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => go(+b.dataset.s));
  sl.addEventListener('scroll', () => document.querySelectorAll('[data-s]').forEach((b, n) => b.setAttribute('aria-current', n === at())));
  if (count > 1) setInterval(() => go(at() + 1), 4000);
}
