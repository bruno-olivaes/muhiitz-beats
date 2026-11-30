# Muhiitz Beats — Full-Stack Beat Storefront & Marketplace

[![CI](https://github.com/bruno-olivaes/muhiitz-beats/actions/workflows/ci.yml/badge.svg)](https://github.com/bruno-olivaes/muhiitz-beats/actions/workflows/ci.yml)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%26_Auth-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Cloudflare R2](https://img.shields.io/badge/Cloudflare_R2-S3_Presigned_URLs-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://www.cloudflare.com/)
[![Mercado Pago](https://img.shields.io/badge/Mercado_Pago-Pix_%26_Cart%C3%A3o-00B1EA?style=flat-square)](https://www.mercadopago.com.br/)
[![Vitest](https://img.shields.io/badge/Vitest-Unit_Tests-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)

Loja oficial e marketplace de beats inspirada no fluxo do BeatStars, construída em **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Supabase**, **Cloudflare R2** e **Mercado Pago (Pix + Cartão com liberação automática via webhook)**.

> *Full-stack beat marketplace & storefront featuring global audio playback, multi-tier licensing (MP3, WAV, Stems, Exclusive auto-lock), automatic bundle/coupon pricing, Cloudflare R2 presigned downloads, Mercado Pago Pix/Card webhook fulfillment, and an admin CMS.*

---

## Arquitetura Full Stack

```mermaid
flowchart LR
    U["Comprador / Produtor (Browser)"] --> UI["Vitrine + Player Global + /admin (Next.js 15 / React 19)"]
    UI --> API["Next.js Route Handlers & Zod Validation"]
    API --> DB["Supabase (PostgreSQL + Auth) / Modo Local Demo"]
    API --> R2["Cloudflare R2 (AWS S3 SDK + Presigned URLs)"]
    API --> MP["Mercado Pago (Checkout Pix/Cartão + Webhook)"]
    MP -->|Notificação de Pagamento| API
    API -->|Liberação & Trava Exclusiva| CLIENT["Área do Cliente (/conta) — Downloads Seguros"]
```

---

## Funcionalidades Entregues

- **Vitrine do Comprador & Player Global:** Catálogo com busca, filtros por gênero, BPM e tom, player de áudio fixo persistente entre rotas e página individual por beat (`/beat/[slug]`).
- **Motor de Licenças, Combos & Cupons:** Modal de seleção de licenças (`MP3`, `WAV`, `Stems ZIP` e `Licença Exclusiva`), combos automáticos (*Compre 2, Leve 1 Grátis*), cupons percentuais ou de valor fixo e trava automática de beats vendidos com exclusividade.
- **Checkout & Pagamentos (Mercado Pago):** Suporte a Pix e Cartão em BRL com validação via webhook (`/api/webhooks/mercadopago`) e liberação imediata dos arquivos na área do cliente (`/conta`).
- **Storage Privado Escalável (Cloudflare R2):** Buckets separados para capas/previews públicos e masters privados (MP3 limpo, WAV, Stems ZIP) entregues via **AWS S3 Presigned URLs** com tempo de expiração.
- **Painel ADM / CMS (`/admin`):** Dashboard de vendas e plays, upload direto de beats, gestão de licenças, combos/cupons, pedidos e personalização visual da loja.
- **Qualidade & Tipagem:** Validação estrita com `Zod`, `tsc --noEmit` e testes unitários do motor de preços e regras de negócio com **Vitest**.

---

## Quick Start (Modo Local Demo — Zero Configuração)

Sem variáveis externas configuradas, a aplicação inicia automaticamente em **Modo Local Demo** usando armazenamento local, áudios demonstrativos sintetizados e simulador de checkout Pix/Cartão.

```bash
npm install
npm run seed:audio
npm run dev
```

Acesse:
- **Loja:** `http://localhost:3000`
- **Login / Cadastro:** `http://localhost:3000/login`
- **Painel ADM:** `http://localhost:3000/admin`

### Testes & Checagens Locais

```bash
npm run typecheck   # Checagem estrita TypeScript (tsc --noEmit)
npm test            # Testes unitários no Vitest (motor de preços, combos e licenças)
npm run build       # Build de produção Next.js 15
```

Para conectar **Supabase**, **Cloudflare R2** e **Mercado Pago** em produção, siga o passo a passo em [`SETUP.md`](./SETUP.md).
