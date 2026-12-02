// Busca a foto da fonte pelo servidor da valentynne (evita bloqueio de "hotlink") e deixa em cache na CDN.
const MAX = 4 * 1024 * 1024;
export default async function handler(req, res) {
  let u;
  try { u = new URL(String(req.query.u || '')); } catch { return res.status(400).end('url inválida'); }
  const h = u.hostname.toLowerCase();
  if (u.protocol !== 'https:' || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[|0\.)/.test(h) || !h.includes('.'))
    return res.status(400).end('url não permitida');
  try {
    const r = await fetch(u, { redirect: 'follow', headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      'Accept': 'image/avif,image/webp,image/*,*/*;q=0.8', 'Referer': u.origin + '/' } });
    const ct = r.headers.get('content-type') || '';
    if (!r.ok || !ct.startsWith('image/')) { console.error('img', r.status, ct, u.href); return res.redirect(302, u.href); }
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX) return res.redirect(302, u.href);
    res.setHeader('Content-Type', ct);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400');
    return res.status(200).send(buf);
  } catch (e) { console.error('img', e.message, u.href); return res.redirect(302, u.href); }
}
