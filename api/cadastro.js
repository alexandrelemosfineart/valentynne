// Cadastro Valentynne -> contato no Resend + e-mail de boas-vindas + aviso ao Alexandre
// Vercel: RESEND_API_KEY (obrigatória), RESEND_SEGMENT_ID e UNSUB_SECRET (opcionais)
import { FROM, OWNER, REPLY_TO, esc, resend, welcomeHtml, unsubUrl } from './_lib.js';
const SEGMENT = process.env.RESEND_SEGMENT_ID || '52157199-9359-4bbc-b2ae-2203e1a3d933';
const PERFIS = ['Arquiteto(a)', 'Designer de interiores', 'Colecionador(a)', 'Galerista ou marchand', 'Artista ou fotógrafo(a)', 'Amante da arte', 'Outro'];
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido.' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (typeof b.t === 'number' && b.t < 1500) return res.status(400).json({ erro: 'Tente de novo em instantes.' });
  const email = String(b.email || '').trim().toLowerCase();
  const nome = String(b.nome || '').trim().slice(0, 80);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ erro: 'E-mail inválido.' });
  if (!nome) return res.status(400).json({ erro: 'Digite seu nome.' });
  if (!b.alertas) return res.status(400).json({ erro: 'Marque a opção para receber os alertas diários.' });
  const perfil = PERFIS.includes(b.perfil) ? b.perfil : 'Outro';
  const cidade = String(b.cidade || '').trim().slice(0, 80) || 'nao_informada';
  const al = b.alfineart ? 'sim' : 'nao';
  const [first, ...rest] = nome.split(/\s+/);
  try {
    const c = await resend('/contacts', 'POST', {
      email, first_name: first, last_name: rest.join(' '), unsubscribed: false,
      properties: { perfil, cidade, aceita_al_fine_art: al, data_consentimento: new Date().toISOString() },
      segments: [{ id: SEGMENT }]
    });
    const jaExiste = !c.ok && /already exists/i.test(c.text);
    if (!c.ok && !jaExiste) { console.error('contato', c.status, c.text); return res.status(502).json({ erro: 'Não foi possível concluir agora. Tente de novo em instantes.' }); }
    if (jaExiste) await resend('/contacts/' + encodeURIComponent(email), 'PATCH', { unsubscribed: false });
    const w = await resend('/emails', 'POST', {
      from: FROM, reply_to: REPLY_TO, to: [email], subject: 'Bem-vindo(a) à valentynne', html: welcomeHtml(nome, email),
      headers: { 'List-Unsubscribe': `<${unsubUrl(email)}>` }
    });
    if (!w.ok) console.error('boas-vindas', w.status, w.text);
    const a = await resend('/emails', 'POST', {
      from: FROM, to: [OWNER], subject: `Novo cadastro na valentynne: ${nome} (${perfil})`,
      html: `<p style="font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6"><b>${esc(nome)}</b><br>${esc(email)}<br>Perfil: ${esc(perfil)}<br>Cidade: ${esc(cidade)}<br>Aceita novidades da Alexandre Lemos Fine Art: <b>${al}</b>${jaExiste ? '<br><i>(já estava cadastrado)</i>' : ''}</p>`
    });
    if (!a.ok) console.error('aviso', a.status, a.text);
    console.log('cadastro ok', jaExiste ? 'existente' : 'novo', 'boas-vindas', w.status);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ erro: 'Não foi possível concluir agora. Tente de novo em instantes.' });
  }
}
