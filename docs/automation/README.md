# Automação de Captação — Vercel (Ativa) ou Cloudflare Workers

O formulário de diagnóstico em 3 etapas de `marcic.tech` opera em conjunto com o projeto serverless `marcic-lead-api` na **Vercel** e mantém fallback automático para briefing estruturado com envio em 1 clique no WhatsApp caso ocorra queda de rede.

---

## Arquitetura Ativa — Vercel Functions + Private Blob (`gru1` São Paulo)

- **Endpoint público de captação:** `https://marcic-lead-api.vercel.app/api/lead` (referenciado em [vercel-api-lead.js](vercel-api-lead.js))
  - CORS estrito para `https://marcic.tech` e honeypot anti-spam (`website`).
  - Lead scoring B2B automático (`0–100`) com classificação `hot` / `warm` / `standard` baseada em momento operacional, e-mail corporativo, empresa informada, profundidade do resumo e serviço.
  - Geração de protocolo único (`MT-XXXXXX`) retornado ao cliente na tela de confirmação e anexado ao botão de aceleração no WhatsApp.
  - **Persistência privada garantida:** grava cada lead em JSON no **Vercel Private Blob (`marcic-leads`, região `gru1`)** antes de qualquer notificação secundária.
  - **Notificações plug-and-play (opcionais, zero mudança de código):**
    - `RESEND_API_KEY` + `LEAD_FROM_EMAIL`: ativa envio imediato de alerta para `LEAD_TO_EMAIL` e resposta automática localizada para o lead.
    - `CRM_WEBHOOK_URL`: envia payload JSON completo + resumo formatado para Slack, Discord, Telegram, n8n, Make, Pipedrive ou HubSpot.
- **Endpoint privado de leitura/exportação:** `/api/leads` (protegido por `Authorization: Bearer $LEADS_ADMIN_TOKEN`, com suporte a `?format=csv`).

O workflow [deploy.yml](../../.github/workflows/deploy.yml) lê `vars.MARCIC_LEAD_ENDPOINT` no build do `marcic.tech`, libera automaticamente a origem na CSP (`connect-src` e `form-action`) e injeta `<meta name="marcic-lead">`.

---

## Alternativa — Cloudflare Workers (`cloudflare-lead-worker.js`)

Caso queira migrar o endpoint para Cloudflare Workers:

1. Crie uma pasta temporária fora do repositório com [cloudflare-lead-worker.js](cloudflare-lead-worker.js) e um `wrangler.jsonc`.
2. Configure os segredos (`RESEND_API_KEY`, `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL` e `CRM_WEBHOOK_URL` opcional).
3. Faça o deploy (`npx wrangler deploy`) e atualize `MARCIC_LEAD_ENDPOINT` nas variáveis do GitHub Actions.
