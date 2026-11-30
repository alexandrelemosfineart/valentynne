# valentynne — arte no mundo

Site e app (PWA) de notícias diárias de arte, arquitetura, design e fotografia. Apresentado por Alexandre Lemos Fine Art.

- `index.html` — página (lê a edição do dia em `edicao.json`)
- `edicao.json` — edição do dia, atualizada automaticamente toda manhã
- `api/cadastro.js` — cadastro de leitores no Resend
- `manifest.webmanifest`, `sw.js`, `icons/`, `apple-touch-icon.png` — instalação como app (iPhone, Android, computador)

Na Vercel, defina a variável de ambiente `RESEND_API_KEY`.
