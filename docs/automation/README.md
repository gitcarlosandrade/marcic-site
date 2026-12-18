# Automação de Captação — Vercel + Meta WhatsApp Cloud API

O formulário de diagnóstico em 3 etapas de `marcic.tech` opera via `POST` direto para o projeto serverless `marcic-lead-api` na **Vercel** (sem redirecionar ou abrir apps do visitante).

---

## Arquitetura Ativa — Vercel Functions + Private Blob (`gru1` São Paulo)

- **Endpoint público de captação:** `https://marcic-lead-api.vercel.app/api/lead` (código espelhado em [vercel-api-lead.js](vercel-api-lead.js))
  - CORS estrito para `https://marcic.tech` e honeypot anti-spam (`website`).
  - Normalização automática do WhatsApp para padrão internacional E.164 (ex.: `(11) 99999-9999` → `5511999999999`).
  - Lead scoring B2B automático (`0–100`) com classificação `hot` / `warm` / `standard`.
  - Geração de protocolo único (`MT-XXXXXX`) retornado na tela de confirmação.
  - **Persistência privada garantida:** grava cada lead em JSON no **Vercel Private Blob (`marcic-leads`, região `gru1`)** com auditoria de entrega (`delivery.whatsappLead`).
- **Endpoint privado de leitura/exportação:** `/api/leads` (protegido por `Authorization: Bearer $LEADS_ADMIN_TOKEN`, com suporte a `?format=csv`).

---

## Ativação do WhatsApp Automático (Meta Cloud API oficial)

A integração já está programada em `api/lead.js` e entra no ar automaticamente sem alterar código:

1. No **Meta for Developers**, crie um app tipo **Business** e adicione o produto **WhatsApp** conectando o seu número comercial.
2. No **WhatsApp Manager → Modelos de mensagem**, crie um template na categoria **Utility** chamado `marcic_lead_confirmation` (idioma `pt_BR`) com este texto:
   > Olá, `{{1}}`! Recebemos a solicitação da `{{2}}` na Marcic Tech sob o protocolo `{{3}}`.
   > Nossa engenharia já iniciou a análise sobre `{{4}}` e retornará em até 1 dia útil com os próximos passos.
   > Se quiser adiantar algum detalhe ou mandar um áudio por aqui, é só responder esta mensagem.
3. Na Vercel (**`marcic-lead-api` → Settings → Environment Variables**), adicione e faça um redeploy:
   - `WHATSAPP_PHONE_NUMBER_ID`: ID do número remetente na Meta
   - `WHATSAPP_ACCESS_TOKEN`: Token permanente de Usuário do Sistema (Meta Business Suite)
   - `WHATSAPP_TEMPLATE_NAME` *(opcional)*: `marcic_lead_confirmation` (padrão)
   - `WHATSAPP_OWNER_PHONE` / `WHATSAPP_OWNER_TEMPLATE_NAME` *(opcionais)*: para você receber um ping no seu WhatsApp pessoal a cada novo lead.
4. **Outros canais opcionais (já suportados):** `RESEND_API_KEY` + `LEAD_FROM_EMAIL` (e-mail transacional) e `CRM_WEBHOOK_URL` (Slack, Discord, n8n, HubSpot, Pipedrive).
