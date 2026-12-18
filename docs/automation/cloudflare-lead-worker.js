// Worker de captação autônoma para marcic.tech (Cloudflare Workers, zero dependências externas).
// Recebe o diagnóstico em 3 etapas, valida origem/honeypot, envia notificação via Resend,
// responde automaticamente quando o contato é e-mail e encaminha para webhook opcional (n8n/Notion/CRM).

const ALLOWED_ORIGINS = new Set(["https://marcic.tech"]);

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.has(origin) ? origin : "https://marcic.tech";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function json(status, body, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) },
  });
}

function looksLikeEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function sendResendEmail(apiKey, payload) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Resend HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST") {
      return json(405, { ok: false, error: "Method not allowed" }, origin);
    }
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return json(403, { ok: false, error: "Origin not allowed" }, origin);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json(400, { ok: false, error: "Invalid JSON" }, origin);
    }

    // Honeypot anti-spam: se preenchido por robô, responde 200 sem encaminhar.
    if (typeof body.website === "string" && body.website.trim() !== "") {
      return json(200, { ok: true }, origin);
    }

    const name = String(body.name || "").trim().slice(0, 120);
    const company = String(body.company || "").trim().slice(0, 120);
    const contact = String(body.contact || "").trim().slice(0, 160);
    const summary = String(body.summary || "").trim().slice(0, 2000);
    const service = String(body.service || "general").trim().slice(0, 40);
    const stage = String(body.stage || "unknown").trim().slice(0, 40);
    const lang = String(body.lang || "pt-BR").trim().slice(0, 10);
    const page = String(body.page || "/").trim().slice(0, 200);
    const utm = body.utm && typeof body.utm === "object" ? body.utm : {};

    if (!name || !contact || !summary) {
      return json(400, { ok: false, error: "Missing required fields" }, origin);
    }

    const textLines = [
      `Novo diagnóstico recebido via marcic.tech`,
      ``,
      `Serviço: ${service}`,
      `Momento: ${stage}`,
      `Nome: ${name}`,
      ...(company ? [`Empresa: ${company}`] : []),
      `Contato: ${contact}`,
      `Idioma: ${lang}`,
      `Página: ${page}`,
      ...(Object.keys(utm).length > 0 ? [`UTM: ${JSON.stringify(utm)}`] : []),
      ``,
      `Resumo:`,
      summary,
    ].join("\n");

    const tasks = [];

    if (env.RESEND_API_KEY && env.LEAD_TO_EMAIL && env.LEAD_FROM_EMAIL) {
      tasks.push(
        sendResendEmail(env.RESEND_API_KEY, {
          from: env.LEAD_FROM_EMAIL,
          to: [env.LEAD_TO_EMAIL],
          subject: `[marcic.tech] Novo diagnóstico: ${service} — ${name}`,
          text: textLines,
          ...(looksLikeEmail(contact) ? { reply_to: contact } : {}),
        }),
      );

      if (looksLikeEmail(contact)) {
        tasks.push(
          sendResendEmail(env.RESEND_API_KEY, {
            from: env.LEAD_FROM_EMAIL,
            to: [contact],
            subject: "Recebemos seu diagnóstico — Marcic Tech",
            text: [
              `Olá, ${name}!`,
              ``,
              `Recebemos o resumo do seu projeto na Marcic Tech e responderemos em até 1 dia útil.`,
              ``,
              `Resumo enviado:`,
              `Serviço: ${service}`,
              summary,
              ``,
              `Se preferir falar ainda hoje, responda este e-mail ou chame no WhatsApp: +55 11 97434-4993.`,
            ].join("\n"),
          }),
        );
      }
    }

    if (env.CRM_WEBHOOK_URL) {
      tasks.push(
        fetch(env.CRM_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, company, contact, summary, service, stage, lang, page, utm, receivedAt: new Date().toISOString() }),
        }).then((res) => {
          if (!res.ok) throw new Error(`Webhook HTTP ${res.status}`);
        }),
      );
    }

    try {
      await Promise.all(tasks);
      console.log(JSON.stringify({ event: "lead_forwarded", service, stage, lang }));
      return json(200, { ok: true }, origin);
    } catch (err) {
      console.error(JSON.stringify({ event: "lead_error", message: String(err) }));
      return json(502, { ok: false, error: "Delivery failed" }, origin);
    }
  },
};
