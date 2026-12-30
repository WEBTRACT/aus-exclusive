// Admin dashboard. The database rules decide who may change stock.
const db = supabase.createClient(CFG.url, CFG.key);
const $ = id => document.getElementById(id);
const form = $('item');
let items = [], editing = null;
const say = t => { $('msg').textContent = t; $('msg').scrollIntoView({ block: 'nearest' }); };

async function start() {
  const { data } = await db.auth.getSession();
  $('login').hidden = !!data.session;
  $('dash').hidden = !data.session;
  if (data.session) { load(); loadSlides(); }
}

async function load() {
  const { data, error } = await db.from('items').select('*').order('created_at', { ascending: false });
  if (error) return say('Could not load stock: ' + error.message);
  items = data;
  $('list').replaceChildren(...items.map(i => {
    const row = document.createElement('div'); row.className = 'row';
    const name = document.createElement('span'); name.textContent = `${i.name}: ${i.stock} left, ${i.discount}% off`;
    const btns = document.createElement('span');
    for (const [label, run] of [['Edit', () => edit(i)], ['Delete', () => remove(i)]]) {
      const b = document.createElement('button'); b.className = 'link'; b.textContent = label; b.onclick = run;
      btns.append(b, ' ');
    }
    row.append(name, btns); return row;
  }));
}

function edit(i) {
  form.reset(); editing = i; $('title').textContent = 'Edit item';
  for (const k of ['name', 'category', 'description', 'price', 'stock', 'discount', 'colours', 'sizes']) form.elements[k].value = i[k];
  $('title').scrollIntoView();
}

async function remove(i) {
  if (say.last !== i.id) { say.last = i.id; return say('Tap Delete again to remove ' + i.name); }
  const { error } = await db.from('items').delete().eq('id', i.id);
  say(error ? error.message : 'Deleted.'); load();
}

// Shrinks photos before upload so the site stays fast
async function upload(file) {
  const img = await createImageBitmap(file);
  const s = Math.min(1, 1200 / img.width);
  const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8));
  const path = 'item-' + Date.now() + '.jpg';
  const { error } = await db.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' });
  if (error) throw error;
  return db.storage.from('photos').getPublicUrl(path).data.publicUrl;
}

$('login').onsubmit = async e => {
  e.preventDefault();
  const f = e.target.elements;
  const { error } = await db.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
  say(error ? 'Wrong email or password.' : ''); start();
};

form.onsubmit = async e => {
  e.preventDefault();
  const f = form.elements, button = e.submitter; button.disabled = true; say('Saving...');
  try {
    const row = { name: f.name.value.trim(), category: f.category.value.trim(), description: f.description.value.trim(),
      price: +f.price.value, stock: +f.stock.value, discount: +f.discount.value,
      colours: f.colours.value.trim(), sizes: f.sizes.value.trim() };
    if (f.photo.files[0]) row.image_url = await upload(f.photo.files[0]);
    const { data, error } = editing
      ? await db.from('items').update(row).eq('id', editing.id).select()
      : await db.from('items').insert(row).select();
    if (error) throw error;
    if (!data.length) throw new Error('This login is not an admin.');
    form.reset(); say('Saved.'); load();
  } catch (err) { say('Not saved: ' + err.message); }
  button.disabled = false;
};
form.onreset = () => { editing = null; $('title').textContent = 'Add an item'; };
async function loadSlides() {
  const { data, error } = await db.from('slides').select('*').order('created_at');
  if (error) return say('Could not load slides: ' + error.message);
  $('count').textContent = `Front page slides (${data.length} of 5)`;
  $('slides').replaceChildren(...data.map(s => {
    const row = document.createElement('div'); row.className = 'row';
    const img = document.createElement('img'); img.src = s.image_url; img.alt = s.label || 'Slide'; img.width = 44; img.height = 55; img.style.objectFit = 'cover';
    const name = document.createElement('span'); name.textContent = s.label || 'No label';
    const b = document.createElement('button'); b.className = 'link'; b.textContent = 'Remove';
    b.onclick = async () => {
      const { error } = await db.from('slides').delete().eq('id', s.id);
      say(error ? error.message : 'Slide removed.'); loadSlides();
    };
    row.append(img, name, b); return row;
  }));
}

$('slideform').onsubmit = async e => {
  e.preventDefault();
  const f = e.target.elements, button = e.submitter; button.disabled = true; say('Saving...');
  try {
    const image_url = await upload(f.photo.files[0]);
    const { error } = await db.from('slides').insert({ image_url, label: f.label.value });
    if (error) throw error;
    e.target.reset(); say('Slide added.'); loadSlides();
  } catch (err) { say('Not saved: ' + err.message); }
  button.disabled = false;
};

$('out').onclick = async () => { await db.auth.signOut(); start(); };
start();
