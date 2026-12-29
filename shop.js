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
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  cat = b.dataset.tab;
  document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b));
  show();
});
