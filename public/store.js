// Menu and cart, used on every public page
const load = () => { try { return JSON.parse(localStorage.aus_cart) || []; } catch (e) { return []; } };
let cart = load();
const R = n => 'R' + n.toLocaleString('en-US').replace(/,/g, ' ');
const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

const cartLink = el('a', { href: '/cart', className: 'fab' });
const button = el('button', { className: 'menu', textContent: '☰', ariaLabel: 'Menu', ariaExpanded: 'false' });
const nav = el('nav', { id: 'nav' });
document.querySelector('header .w').append(button);
if (!document.getElementById('cart')) document.body.append(cartLink); // floating cart, not needed on the cart page
document.body.append(nav);

function save() {
  try { localStorage.aus_cart = JSON.stringify(cart); } catch (e) {}
  cartLink.textContent = `Cart (${cart.reduce((a, c) => a + c.qty, 0)})`;
}
const held = name => cart.reduce((a, c) => c.name === name ? a + c.qty : a, 0);

function toggle(open) {
  nav.classList.toggle('open', open);
  button.textContent = open ? '✕' : '☰';
  button.ariaExpanded = String(open);
}
button.onclick = () => toggle(!nav.classList.contains('open'));

function menu(cats) {
  const link = (text, href) => el('a', { textContent: text, href, onclick: () => toggle(false) });
  nav.replaceChildren(link('Home', '/'), el('p', { className: 'label', textContent: 'Categories' }),
    ...['All', ...cats].map(c => link(c, '/?cat=' + encodeURIComponent(c) + '#collection')),
    el('p', { className: 'label', textContent: 'Help' }), link('Cart', '/cart'), link('Contact', '/contact'));
}
menu([]);
fetch('/categories').then(r => r.json()).then(menu).catch(() => {});

document.querySelectorAll('.add').forEach(b => b.onclick = () => {
  const name = b.dataset.name;
  const option = [...b.parentNode.querySelectorAll('select')].map(s => s.value).join(', ');
  if (held(name) >= +b.dataset.stock) { b.textContent = 'No more in stock'; return; }
  let line = cart.find(c => c.name === name && c.option === option);
  if (!line) cart.push(line = { name, option, price: +b.dataset.price, qty: 0 });
  line.qty++; line.stock = +b.dataset.stock;
  b.textContent = 'Added'; save();
});

function draw() {
  const box = document.getElementById('cart');
  if (!box) return;
  if (!cart.length) {
    box.replaceChildren(el('p', { textContent: 'Your cart is empty.' }), el('a', { className: 'btn', href: '/#collection', textContent: 'See the collection' }));
    return;
  }
  const total = cart.reduce((a, c) => a + c.price * c.qty, 0);
  const rows = cart.map((c, n) => {
    const step = by => () => {
      if (by > 0 && held(c.name) >= c.stock) return;
      c.qty += by; if (c.qty < 1) cart.splice(n, 1);
      save(); draw();
    };
    return el('div', { className: 'row' },
      el('span', {}, c.name, el('br'), `${c.option} ${R(c.price)}`),
      el('span', {}, el('button', { className: 'qty', textContent: '-', ariaLabel: 'One less', onclick: step(-1) }), ` ${c.qty} `,
        el('button', { className: 'qty', textContent: '+', ariaLabel: 'One more', onclick: step(1) })));
  });
  const text = 'Hi, I would like to order:\n' + cart.map(c => `${c.qty} x ${c.name}${c.option ? ` (${c.option})` : ''} ${R(c.price * c.qty)}`).join('\n') + `\nTotal ${R(total)}`;
  box.replaceChildren(...rows, el('h3', { textContent: 'Total ' + R(total) }),
    el('p', {}, el('a', { className: 'btn', href: 'https://wa.me/27659411582?text=' + encodeURIComponent(text), textContent: 'Checkout on WhatsApp' })));
}
save(); draw();
