import { resend, token, SITE } from './_lib.js';
const page = (t, m) => `<!DOCTYPE html><html lang="pt-BR"><meta name="viewport" content="width=device-width,initial-scale=1"><title>valentynne</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f5f3;font-family:Helvetica,Arial,sans-serif;color:#0e0e0e"><div style="max-width:440px;padding:32px;text-align:center"><div style="font-size:32px;font-weight:800;letter-spacing:-1px">valentynne<span style="color:#ff4b1f">.</span></div><h1 style="font-size:22px;margin:24px 0 8px">${t}</h1><p style="color:#696965;line-height:1.55">${m}</p><p><a href="${SITE}" style="color:#0e0e0e">voltar ao site</a></p></div></body></html>`;
export default async function handler(req, res) {
  const email = String(req.query.e || '').toLowerCase();
  if (!email || req.query.t !== token(email)) { res.status(400).setHeader('Content-Type', 'text/html; charset=utf-8'); return res.send(page('Link inválido', 'Este link de cancelamento não é válido.')); }
  const r = await resend('/contacts/' + encodeURIComponent(email), 'PATCH', { unsubscribed: true });
  if (!r.ok) console.error('descadastro', r.status, r.text);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(r.ok ? page('Cadastro cancelado', 'Você não vai mais receber os e-mails da valentynne. Se mudar de ideia, é só se cadastrar de novo no site.') : page('Não foi possível agora', 'Tente de novo em alguns minutos.'));
}
