// Worker API Sewa ZX. Butuh: KV binding "SEWAZX_KV" dan secret "ADMIN_TOKEN".
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Cache-Control': 'no-store'
};
const json = (data, status = 200) => Response.json(data, { status, headers: CORS });

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (!new URL(req.url).pathname.startsWith('/api/state')) return json({ error: 'not found' }, 404);

    const auth = req.headers.get('Authorization');
    const isAdmin = !!env.ADMIN_TOKEN && auth === `Bearer ${env.ADMIN_TOKEN}`;
    if (auth && !isAdmin) return json({ error: 'kata sandi salah' }, 401);

    if (req.method === 'GET') {
      const data = (await env.SZX_STATE_KV.get('state', 'json')) || {};
      if (isAdmin) return json(data);
      // Pengunjung umum tidak menerima data booking/pelanggan dan servis
      const { updatedAt, fleet, siteSettings, promoTexts } = data;
      return json({ updatedAt, fleet, siteSettings, promoTexts });
    }
    if (req.method === 'PUT') {
      if (!isAdmin) return json({ error: 'tidak diizinkan' }, 401);
      await env.SZX_STATE_KV.put('state', JSON.stringify(await req.json()));
      return json({ ok: true });
    }
    return json({ error: 'method' }, 405);
  }
};
