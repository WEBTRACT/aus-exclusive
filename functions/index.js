// Builds the shop page on the server with the latest stock
const HEAD = `<!doctype html><!-- Built by Webtract -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AUS Exclusive | Tables and home goods</title><meta name="description" content="See what is in store at AUS Exclusive and ask about it on WhatsApp."><link rel="icon" href="/logo.jpg">
<meta property="og:title" content="AUS Exclusive | Tables and home goods"><meta property="og:description" content="See what is in store at AUS Exclusive and ask about it on WhatsApp."><meta property="og:image" content="__ORIGIN__/logo.jpg">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Plus+Jakarta+Sans:wght@300;400;500&display=swap" rel="stylesheet"><link rel="stylesheet" href="/style.css"><script src="/store.js" defer></script></head><body>
<header><div class="w"><a class="brand" href="/"><img src="/logo.jpg" alt="AUS Exclusive logo">AUS EXCLUSIVE</a></div></header>`;
const FOOT = `<script src="/shop.js"></script><footer><div class="w"><h3>AUS Exclusive</h3><p><a href="https://wa.me/27659411582">WhatsApp 065 941 1582</a><br><a href="https://www.instagram.com/aus.exclusivee">Instagram</a></p><p><a href="/privacy">Privacy policy</a> &nbsp; <a href="/terms">Terms and conditions</a></p><p><a href="https://webtract.pages.dev/">Website by Webtract</a></p></div></footer></body></html>`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const R = n => 'R' + Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
const wa = t => 'https://wa.me/27659411582?text=' + encodeURIComponent(t);

const pick = (v, l) => v ? `<select aria-label="${l}">${v.split(',').map(x => x.trim()).filter(Boolean).map(x => `<option>${esc(x)}</option>`).join('')}</select>` : '';

function slider(list) {
  if (!list.length) return '';
  const many = list.length > 1;
  return `<div class="frame"><div class="slides" id="sl">${list.map((s, n) => `<div class="slide"><div class="pic"><img ${n ? 'loading="lazy"' : ''} src="${esc(s.image_url)}" alt="${esc(s.label || 'Store photo')}"></div>${s.label ? `<span class="tag">${esc(s.label)}</span>` : ''}</div>`).join('')}</div>
${many ? `<button class="arr" data-step="-1" aria-label="Previous photo">‹</button><button class="arr r" data-step="1" aria-label="Next photo">›</button><div class="dots">${list.map((s, n) => `<button data-s="${n}" aria-label="Photo ${n + 1}" aria-current="${!n}"></button>`).join('')}</div>` : ''}</div>`;
}

function card(i) {
  const now = i.price * (1 - i.discount / 100);
  return `<article data-cat="${esc(i.category)}" data-text="${esc((i.name + ' ' + i.description).toLowerCase())}">
<div class="shot"><div class="pic">${i.image_url ? `<img loading="lazy" src="${esc(i.image_url)}" alt="${esc(i.name)}">` : 'Photo coming soon'}</div>${i.stock <= 1 ? `<span class="tag">${i.stock == 1 ? 'Last one' : 'Sold out'}</span>` : ''}</div>
<div class="meta"><div><h3>${esc(i.name)}</h3><p>${esc(i.description)}</p>
<p>${i.stock > 0 ? i.stock + ' left' : 'Sold out'}${i.discount ? ', ' + i.discount + '% off' : ''}</p>${pick(i.colours, 'Colour')}${pick(i.sizes, 'Size')}
${i.stock > 0 ? `<button class="add" data-name="${esc(i.name)}" data-price="${Math.round(now)}" data-stock="${i.stock}">Add to cart</button>` : ''}
<a class="link ask" href="${wa('Hi, I am asking about: ' + i.name)}">Ask about this</a></div>
<div class="price">${R(now)}${i.discount ? `<s>${R(i.price)}</s>` : ''}</div></div></article>`;
}

export async function onRequestGet({ env, request }) {
  let items = [], failed = false;
  try {
    const r = await fetch(env.SUPABASE_URL + '/rest/v1/items?select=*&order=created_at.desc',
      { headers: { apikey: env.SUPABASE_ANON_KEY } });
    if (!r.ok) throw new Error();
    items = await r.json();
  } catch (e) { failed = true; }
  let slides = [];
  try {
    const r = await fetch(env.SUPABASE_URL + '/rest/v1/slides?select=*&order=created_at.asc&limit=5',
      { headers: { apikey: env.SUPABASE_ANON_KEY } });
    if (r.ok) slides = await r.json();
  } catch (e) {}
  const cats = ['All', ...new Set(items.map(i => i.category))];
  const best = items.find(i => i.image_url);
  const body = `<main><section class="w hero"><div><h1>Come in,<br><i>look around.</i></h1>
<p>Have a look through what we have. If you like something, send us a message and ask.</p>
<p><a class="btn" href="${wa('Hi AUS Exclusive')}">Message us on WhatsApp</a></p>
<a class="link" href="#collection">See the collection</a></div>
${slider(slides.length ? slides : best ? [{ image_url: best.image_url, label: '' }] : [])}</section>
<section class="w" id="collection"><h2>The collection</h2>
<input class="find" id="find" type="search" placeholder="Search the store" aria-label="Search the store">
<div class="tabs">${cats.map((c, n) => `<button data-tab="${esc(c)}" aria-pressed="${!n}">${esc(c)}</button>`).join('')}</div>
<div class="grid">${items.map(card).join('')}</div>
<p id="none" role="status">${failed ? 'We could not load the stock. Please try again shortly.' : items.length ? '' : 'New stock is being added.'}</p></section></main>`;
  const html = HEAD.replace('__ORIGIN__', new URL(request.url).origin) + body + FOOT;
  return new Response(html, { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store' } });
}
