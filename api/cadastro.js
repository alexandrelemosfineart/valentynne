// Cadastro Valentynne -> contato no Resend (segmento "Valentynne — alertas diários")
// Variáveis de ambiente na Vercel: RESEND_API_KEY (obrigatória), RESEND_SEGMENT_ID (opcional)
const SEGMENT = process.env.RESEND_SEGMENT_ID || '52157199-9359-4bbc-b2ae-2203e1a3d933';
const PERFIS = ['Arquiteto(a)','Designer de interiores','Colecionador(a)','Galerista ou marchand','Artista ou fotógrafo(a)','Amante da arte','Outro'];
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido.' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (typeof b.t === 'number' && b.t < 1500) return res.status(400).json({ erro: 'Tente de novo em instantes.' }); // envio rápido demais = robô
  const email = String(b.email || '').trim().toLowerCase();
  const nome = String(b.nome || '').trim().slice(0, 80);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ erro: 'E-mail inválido.' });
  if (!nome) return res.status(400).json({ erro: 'Digite seu nome.' });
  if (!b.alertas) return res.status(400).json({ erro: 'Marque a opção para receber os alertas diários.' });
  const perfil = PERFIS.includes(b.perfil) ? b.perfil : 'Outro';
  const [first, ...rest] = nome.split(/\s+/);
  const body = {
    email, first_name: first, last_name: rest.join(' '), unsubscribed: false,
    properties: {
      perfil, cidade: String(b.cidade || '').trim().slice(0, 80) || 'nao_informada',
      aceita_al_fine_art: b.alfineart ? 'sim' : 'nao',
      data_consentimento: new Date().toISOString()
    },
    segments: [{ id: SEGMENT }]
  };
  try {
    const r = await fetch('https://api.resend.com/contacts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (r.ok) { console.log('cadastro ok'); return res.status(200).json({ ok: true }); }
    const t = await r.text();
    if (/already exists/i.test(t)) return res.status(200).json({ ok: true });
    console.error('resend', r.status, t);
    return res.status(502).json({ erro: 'Não foi possível concluir agora. Tente de novo em instantes.' });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ erro: 'Não foi possível concluir agora. Tente de novo em instantes.' });
  }
}
