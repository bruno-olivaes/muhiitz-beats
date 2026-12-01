# Muhiitz Beats — Guia de Uso e Deploy

Loja oficial de beats inspirada no fluxo do BeatStars (Under Vato), preparada para o produtor **Muhiitz** (`@muhiitz`) com:
- **Vitrine do Comprador**: catálogo com busca, filtros por gênero/BPM/tom, player global fixo, página individual por beat (`/beat/[slug]`), modal de licenças, combos automáticos, cupons, checkout Pix/Cartão e área do cliente (`/conta`) com downloads seguros.
- **Painel ADM (`/admin`)**: dashboard de vendas e plays, upload direto de beats (capa, preview com tag, MP3 limpo, WAV e Stems ZIP), gestão de licenças, combos/cupons, pedidos e configurações visuais do site (CMS).

---

## 1. Rodar localmente agora (Modo Local Demo — zero configuração)

Sem nenhuma variável externa configurada, o sistema roda automaticamente no **Modo Local Demo** usando `data/local-store.json`, áudios sintetizados em `public/demo-audio/` e simulador de Pix/Cartão.

```bash
npm install
npm run seed:audio
npm run dev
```

Acesse:
- **Loja:** `http://localhost:3000`
- **Login / Cadastro:** `http://localhost:3000/login`
- **Painel ADM:** `http://localhost:3000/admin`

### Credenciais de Teste (Modo Local)
- **ADM:** `admin@muhiitz.com` / `muhiitz2026`
- **Cliente:** `mc@exemplo.com` / `cliente123`
- **Cupons de teste:** `MUHIITZ10` (10% off) e `BEMVINDO25` (R$ 25,00 off acima de R$ 100,00)
- **Combo ativo:** *Compre 2, Leve 1 Grátis* (adicione 3 beats MP3/WAV/Stems no carrinho)

---

## 2. Conectar Produção (Supabase + Cloudflare R2 + Mercado Pago)

Copie `.env.example` para `.env.local` e preencha as credenciais abaixo:

### A) Supabase (Banco PostgreSQL + Auth)
1. Crie um projeto no [Supabase](https://supabase.com).
2. Abra o **SQL Editor** e execute o arquivo `supabase/migrations/001_initial_schema.sql`.
3. Em **Project Settings → API**, copie para `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Crie o usuário do Muhiitz no site (`/login`) e promova-o a ADM no SQL Editor:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'email-do-muhiitz@exemplo.com';
   ```

### B) Cloudflare R2 (Armazenamento de Áudios Pesados sem taxa de egresso)
1. Crie dois buckets no R2:
   - `muhiitz-public` (habilite acesso público / domínio customizado para capas e previews com tag)
   - `muhiitz-private` (mantenha **privado** — guarda MP3 limpo, WAV e Stems ZIP)
2. Configure **CORS** em ambos os buckets para permitir `PUT` e `GET` direto do seu domínio:
   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000", "https://seu-dominio.com.br"],
       "AllowedMethods": ["GET", "PUT", "HEAD"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
3. Gere um R2 API Token com permissão de leitura/escrita e preencha no `.env.local`:
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`
   - `R2_PUBLIC_BUCKET`, `R2_PRIVATE_BUCKET`, `R2_PUBLIC_BASE_URL`

### C) Mercado Pago (Pix + Cartão em BRL + Liberação Automática)
1. No painel [Mercado Pago Developers](https://www.mercadopago.com.br/developers), crie uma aplicação e pegue o **Access Token**.
2. Preencha `MERCADO_PAGO_ACCESS_TOKEN` e `NEXT_PUBLIC_APP_URL` no `.env.local`.
3. O checkout já envia `notification_url` apontando para `${NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`, que valida o pagamento na API do Mercado Pago, libera os downloads e trava automaticamente beats vendidos com Licença Exclusiva.

---

## 3. Colocar Online Grátis Agora (GitHub + Vercel)

Você pode publicar uma versão funcional na hora (com os 6 beats demo, player, carrinho, combos, simulador de Pix/Cartão e Painel ADM) sem pagar nada de servidor ou banco:

1. Crie um repositório vazio no seu GitHub (ex.: `muhiitz-beats`).
2. Envie o projeto local para o GitHub:
   ```bash
   git remote add origin https://github.com/SEU-USUARIO/muhiitz-beats.git
   git push -u origin main
   ```
3. Acesse [vercel.com](https://vercel.com), clique em **Add New → Project**, selecione o repositório `muhiitz-beats` e clique em **Deploy**.
4. Em poucos segundos você terá um link público gratuito (`https://muhiitz-beats.vercel.app`) para enviar ao cliente.
5. **Domínio próprio (opcional):** quando quiser tirar `.vercel.app`, conecte um domínio próprio direto nas configurações da Vercel com SSL grátis. No Brasil, o `.com.br` pelo [Registro.br](https://registro.br) (~R$ 40/ano) costuma ser mais barato que `.net` ou `.com`.

---

## 4. Scripts Úteis

- `npm test` — executa os testes unitários do motor de preços (combos, cupons, exclusivas)
- `npm run typecheck` — checagem estrita de TypeScript
- `npm run build` — build de produção Next.js
- `npm run seed:audio` — recria os arquivos `.wav`, capas e arquivos privados de demonstração
