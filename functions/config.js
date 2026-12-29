// Sends the public Supabase settings to the admin page
export function onRequestGet({ env }) {
  return new Response('window.CFG=' + JSON.stringify({ url: env.SUPABASE_URL, key: env.SUPABASE_ANON_KEY }),
    { headers: { 'content-type': 'text/javascript' } });
}
