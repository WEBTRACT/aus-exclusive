// Category names for the menu, taken from the stock
export async function onRequestGet({ env }) {
  let names = [];
  try {
    const r = await fetch(env.SUPABASE_URL + '/rest/v1/items?select=category',
      { headers: { apikey: env.SUPABASE_ANON_KEY } });
    if (r.ok) names = [...new Set((await r.json()).map(i => i.category))].sort();
  } catch (e) {}
  return Response.json(names);
}
