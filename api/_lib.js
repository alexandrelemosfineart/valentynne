import crypto from 'node:crypto';
export const SITE = 'https://valentynne.com.br';
export const FROM = 'valentynne <edicao@valentynne.com.br>';
export const OWNER = 'alexandrelemosfineart@gmail.com';
export const REPLY_TO = 'valentynneoficial@gmail.com';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const token = email => crypto.createHmac('sha256', process.env.UNSUB_SECRET || process.env.RESEND_API_KEY || 'v').update(email.toLowerCase()).digest('hex').slice(0, 32);
export const unsubUrl = email => `${SITE}/api/descadastro?e=${encodeURIComponent(email)}&t=${token(email)}`;
export async function resend(path, method, body) {
  const r = await fetch('https://api.resend.com' + path, {
    method, headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await r.text();
  return { ok: r.ok, status: r.status, text };
}
export function welcomeHtml(nome, email) {
  const n = esc(nome.split(/\s+/)[0]);
  return `<!DOCTYPE html><html lang="pt-BR"><body style="margin:0;background:#f5f5f3;font-family:Helvetica,Arial,sans-serif;color:#0e0e0e">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f3"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="padding:28px 32px 20px;border-bottom:1px solid #e3e3df">
<span style="font-size:30px;font-weight:800;letter-spacing:-1px">valentynne</span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#ff4b1f;vertical-align:top;margin:4px 0 0 2px"></span>
<div style="font-family:Courier New,monospace;font-size:12px;letter-spacing:1px;color:#696965;text-transform:uppercase;margin-top:6px">arte no mundo</div></td></tr>
<tr><td style="background:#ff4b1f;padding:28px 32px">
<div style="font-size:30px;line-height:1.05;font-weight:800;letter-spacing:-1px">bem-vindo(a), ${n}.</div>
<div style="font-size:16px;line-height:1.55;margin-top:12px">Seu cadastro está confirmado. A partir de amanhã, todo dia às 07:00, você recebe a edição da valentynne.</div></td></tr>
<tr><td style="padding:28px 32px;font-size:15.5px;line-height:1.6">
<p style="margin:0 0 14px"><b>O que chega no seu e-mail:</b></p>
<p style="margin:0 0 8px">— Leilões e mercado de arte, com os números que importam</p>
<p style="margin:0 0 8px">— Exposições, feiras e a agenda da semana no Brasil e no mundo</p>
<p style="margin:0 0 8px">— Arquitetura, interiores e design</p>
<p style="margin:0 0 20px">— Concursos de fotografia e seus prazos</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#ff4b1f;border-radius:999px"><a href="${SITE}" style="display:inline-block;padding:14px 24px;color:#0e0e0e;font-weight:700;text-decoration:none;font-size:15px">ler a edição de hoje →</a></td></tr></table>
<p style="margin:28px 0 10px;font-size:14px;line-height:1.55;color:#696965">Tenha a valentynne como app no celular: ícone na tela inicial e a edição do dia num toque.</p><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border:1.5px solid #ff4b1f;border-radius:999px"><a href="${SITE}/#app" style="display:inline-block;padding:11px 20px;color:#ff4b1f;font-weight:700;text-decoration:none;font-size:14px">instalar o app no celular →</a></td></tr></table>
</td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid #e3e3df;font-size:12.5px;line-height:1.6;color:#696965">
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:12px"><tr><td style="padding-right:10px"><a href="https://alexandrelemosfineart.com.br"><img src="${SITE}/img/al-fine-art.png" width="32" height="32" alt="AL" style="display:block;border:0"></a></td><td style="font-size:12.5px;line-height:1.5;color:#696965">Apresentado por <a href="https://alexandrelemosfineart.com.br" style="color:#0e0e0e;font-weight:700;text-decoration:none">Alexandre Lemos Fine Art</a><br><a href="https://alexandrelemosfineart.com.br" style="color:#696965">site</a> · <a href="https://www.instagram.com/alexandrelemosfineart/" style="color:#696965">instagram</a></td></tr></table>
Este é um e-mail automático, não é preciso respondê-lo. Para falar com a valentynne: <a href="mailto:valentynneoficial@gmail.com" style="color:#0e0e0e">valentynneoficial@gmail.com</a><br>Você recebe este e-mail porque se cadastrou em valentynne.com.br com ${esc(email)}. Não foi você? <a href="${unsubUrl(email)}" style="color:#696965">Cancelar o cadastro</a>.
</td></tr></table></td></tr></table></body></html>`;
}
