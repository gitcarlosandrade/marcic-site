# Automação de Captação — Vercel ou Cloudflare Workers

O formulário de diagnóstico em 3 etapas de `marcic.tech` já funciona 100% no modo estático (gerando o briefing estruturado com envio em 1 clique para WhatsApp, e-mail e cópia).

Quando quiser ativar o **envio automático em segundo plano** (notificação imediata por e-mail + resposta automática ao cliente + webhook opcional para CRM/Notion/n8n), escolha uma das opções abaixo — ambas usam o mesmo contrato JSON e são gratuitas no plano inicial.

---

## Opção 1 — Vercel Functions (`api/lead.js`) — Recomendada

1. Crie um repositório pequeno no GitHub (ex.: `marcic-lead-api`) contendo apenas:
   - `api/lead.js` (copiado de [vercel-api-lead.js](vercel-api-lead.js))
   - `package.json`:
     ```json
     { "name": "marcic-lead-api", "private": true, "type": "module" }
     ```
2. Conecte esse repositório na **Vercel** (plano Hobby gratuito).
3. Em **Settings → Environment Variables** na Vercel, adicione:
   - `RESEND_API_KEY`: chave da API do Resend (plano gratuito cobre até 3.000 e-mails/mês).
   - `LEAD_TO_EMAIL`: `carlos@marcic.tech`
   - `LEAD_FROM_EMAIL`: ex. `Marcic Tech <contato@marcic.tech>` (domínio verificado no Resend).
   - `CRM_WEBHOOK_URL` *(opcional)*: URL de webhook do n8n, Make, Notion ou Pipedrive.
4. Faça o deploy e copie a URL da função:
   `https://<seu-projeto>.vercel.app/api/lead`
5. No GitHub deste repositório (`marcic-site`), vá em **Settings → Secrets and variables → Actions → Variables** e crie:
   - `MARCIC_LEAD_ENDPOINT` = `https://<seu-projeto>.vercel.app/api/lead`

Pronto! O workflow [deploy.yml](../../.github/workflows/deploy.yml) já lê `vars.MARCIC_LEAD_ENDPOINT` no build, libera automaticamente a origem na CSP (`connect-src` e `form-action`) e ativa o envio em segundo plano (com fallback automático para WhatsApp caso ocorra falha de rede).

---

## Opção 2 — Cloudflare Workers (`cloudflare-lead-worker.js`)

1. Crie uma pasta temporária fora do repositório com [cloudflare-lead-worker.js](cloudflare-lead-worker.js) e um `wrangler.jsonc`:

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "marcic-lead-capture",
  "main": "cloudflare-lead-worker.js",
  "compatibility_date": "2026-12-18",
  "observability": {
    "enabled": true,
    "traces": {
      "enabled": true
    }
  }
}
```

2. Configure os segredos no Worker (`wrangler secret put ...`):
   - `RESEND_API_KEY`, `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL` e `CRM_WEBHOOK_URL` *(opcional)*.
3. Faça o deploy (`npx wrangler deploy`) e defina a URL gerada em `MARCIC_LEAD_ENDPOINT` nas variáveis do GitHub Actions.
