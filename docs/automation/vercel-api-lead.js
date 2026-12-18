// Vercel Function de captação autônoma para marcic.tech (`api/lead.js`).
// Persistência garantida em Vercel Private Blob (`@vercel/blob`), lead scoring B2B, protocolo MT-XXXXXX
// e disparo opcional best-effort via Resend (`RESEND_API_KEY`) e Webhook CRM (`CRM_WEBHOOK_URL`).

import crypto from "node:crypto";
import { put } from "@vercel/blob";

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "msn.com",
  "yahoo.com",
  "yahoo.com.br",
  "icloud.com",
  "me.com",
  "uol.com.br",
  "bol.com.br",
  "terra.com.br",
  "ig.com.br",
  "proton.me",
  "protonmail.com",
]);

const HIGH_TICKET_SERVICES = new Set([
  "troca-de-sistemas",
  "automacao-e-integracoes",
  "aplicativos-e-web",
]);

const PROTOCOL_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function getAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS || "https://marcic.tech";
  const list = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return new Set(list.length > 0 ? list : ["https://marcic.tech"]);
}

function corsHeaders(origin, allowed) {
  const allow = allowed.has(origin) ? origin : "https://marcic.tech";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

function json(status, body, origin, allowed) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(origin, allowed),
    },
  });
}

function looksLikeEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function classifyContact(contact) {
  if (looksLikeEmail(contact)) return "email";
  const digits = contact.replace(/\D/g, "");
  if (digits.length >= 8) return "phone";
  return "other";
}

function isCorporateEmail(email) {
  const domain = email.split("@")[1]?.toLowerCase() || "";
  return Boolean(domain) && !FREE_EMAIL_DOMAINS.has(domain);
}

function sanitizeUtm(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (count >= 10) break;
    if (typeof k !== "string" || typeof v !== "string") continue;
    const key = k.trim().slice(0, 60);
    const val = v.trim().slice(0, 120);
    if (key && val) {
      clean[key] = val;
      count += 1;
    }
  }
  return clean;
}

function computeScore({ service, stage, company, contact, contactType, summary }) {
  let score = 30;
  if (/operac|running|troca|replace|reemplaz|migra|urgent|now/i.test(stage)) {
    score += 25;
  } else if (/escopo|definid|scoped|plan|orcam|budget/i.test(stage)) {
    score += 15;
  } else {
    score += 5;
  }

  if (company.length > 0) score += 15;
  if (contactType === "email" && isCorporateEmail(contact)) score += 15;

  if (summary.length >= 80) {
    score += 15;
  } else if (summary.length >= 30) {
    score += 8;
  }

  if (HIGH_TICKET_SERVICES.has(service)) score += 5;

  const clamped = Math.max(0, Math.min(100, score));
  const priority = clamped >= 70 ? "hot" : clamped >= 45 ? "warm" : "standard";
  return { score: clamped, priority };
}

function generateProtocol() {
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (let i = 0; i < bytes.length; i += 1) {
    code += PROTOCOL_ALPHABET[bytes[i] % PROTOCOL_ALPHABET.length];
  }
  return `MT-${code}`;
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

function formatSummaryText(lead) {
  return [
    `Novo diagnóstico recebido via marcic.tech (${lead.protocol})`,
    `Prioridade: ${lead.priority.toUpperCase()} (${lead.score}/100)`,
    "",
    `Serviço: ${lead.service}`,
    `Momento: ${lead.stage}`,
    `Nome: ${lead.name}`,
    ...(lead.company ? [`Empresa: ${lead.company}`] : []),
    `Contato: ${lead.contact} (${lead.contactType})`,
    `Idioma: ${lead.lang}`,
    `Página: ${lead.page}`,
    ...(Object.keys(lead.utm).length > 0 ? [`UTM: ${JSON.stringify(lead.utm)}`] : []),
    "",
    "Resumo:",
    lead.summary,
  ].join("\n");
}

function autoReplyText(lead) {
  if (lead.lang.startsWith("en")) {
    return [
      `Hi ${lead.name},`,
      "",
      `We received your project brief at Marcic Tech (Reference: ${lead.protocol}).`,
      "We will respond within 1 business day.",
      "",
      "Summary received:",
      `Service: ${lead.service}`,
      lead.summary,
      "",
      "If you want to talk today, reply to this email or message us on WhatsApp: +55 11 97434-4993.",
    ].join("\n");
  }
  if (lead.lang.startsWith("es")) {
    return [
      `Hola, ${lead.name}.`,
      "",
      `Recibimos el resumen de tu proyecto en Marcic Tech (Protocolo: ${lead.protocol}).`,
      "Responderemos en hasta 1 día hábil.",
      "",
      "Resumen enviado:",
      `Servicio: ${lead.service}`,
      lead.summary,
      "",
      "Si prefieres hablar hoy mismo, responde este correo o escríbenos por WhatsApp: +55 11 97434-4993.",
    ].join("\n");
  }
  return [
    `Olá, ${lead.name}!`,
    "",
    `Recebemos o resumo do seu projeto na Marcic Tech (Protocolo: ${lead.protocol}) e responderemos em até 1 dia útil.`,
    "",
    "Resumo enviado:",
    `Serviço: ${lead.service}`,
    lead.summary,
    "",
    "Se preferir falar ainda hoje, responda este e-mail ou chame no WhatsApp: +55 11 97434-4993.",
  ].join("\n");
}

export function OPTIONS(request) {
  const origin = request.headers.get("origin") || "";
  return new Response(null, { status: 204, headers: corsHeaders(origin, getAllowedOrigins()) });
}

export async function POST(request) {
  const allowed = getAllowedOrigins();
  const origin = request.headers.get("origin") || "";
  if (origin && !allowed.has(origin)) {
    return json(403, { ok: false, error: "Origin not allowed" }, origin, allowed);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, error: "Invalid JSON" }, origin, allowed);
  }

  if (!body || typeof body !== "object") {
    return json(400, { ok: false, error: "Invalid payload" }, origin, allowed);
  }

  // Honeypot anti-spam: responde 200 sem persistir.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return json(200, { ok: true }, origin, allowed);
  }

  const name = String(body.name || "").trim().slice(0, 120);
  const company = String(body.company || "").trim().slice(0, 120);
  const contact = String(body.contact || "").trim().slice(0, 160);
  const summary = String(body.summary || "").trim().slice(0, 2000);
  const service = String(body.service || "general").trim().slice(0, 60) || "general";
  const stage = String(body.stage || "unknown").trim().slice(0, 60) || "unknown";
  const lang = String(body.lang || "pt-BR").trim().slice(0, 10) || "pt-BR";
  const page = String(body.page || "/").trim().slice(0, 200) || "/";
  const utm = sanitizeUtm(body.utm);
  const userAgent = (request.headers.get("user-agent") || "").trim().slice(0, 300);

  if (!name || contact.length < 3 || !summary) {
    return json(400, { ok: false, error: "Missing required fields" }, origin, allowed);
  }

  const contactType = classifyContact(contact);
  const { score, priority } = computeScore({ service, stage, company, contact, contactType, summary });
  const protocol = generateProtocol();
  const createdAt = new Date().toISOString();

  const lead = {
    protocol,
    createdAt,
    status: "new",
    priority,
    score,
    service,
    stage,
    name,
    company,
    contact,
    contactType,
    summary,
    lang,
    page,
    utm,
    userAgent,
  };

  const month = createdAt.slice(0, 7);
  const stamp = createdAt.replace(/[:.]/g, "-");
  const pathname = `leads/${month}/${stamp}-${protocol}.json`;

  try {
    await put(pathname, JSON.stringify(lead, null, 2), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
    });
  } catch (err) {
    console.error(JSON.stringify({ event: "lead_storage_error", message: String(err) }));
    return json(502, { ok: false, error: "Storage failed" }, origin, allowed);
  }

  const notifications = [];
  const text = formatSummaryText(lead);
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.LEAD_TO_EMAIL;
  const fromEmail = process.env.LEAD_FROM_EMAIL;
  const webhookUrl = process.env.CRM_WEBHOOK_URL;

  if (resendKey && toEmail && fromEmail) {
    notifications.push(
      sendResendEmail(resendKey, {
        from: fromEmail,
        to: [toEmail],
        subject: `[marcic.tech][${priority.toUpperCase()}] ${protocol} — ${service} (${name})`,
        text,
        ...(contactType === "email" ? { reply_to: contact } : {}),
      }),
    );

    if (contactType === "email") {
      const replySubject = lang.startsWith("en")
        ? `Brief received (${protocol}) — Marcic Tech`
        : lang.startsWith("es")
          ? `Resumen recibido (${protocol}) — Marcic Tech`
          : `Recebemos seu diagnóstico (${protocol}) — Marcic Tech`;
      notifications.push(
        sendResendEmail(resendKey, {
          from: fromEmail,
          to: [contact],
          subject: replySubject,
          text: autoReplyText(lead),
        }),
      );
    }
  }

  if (webhookUrl) {
    notifications.push(
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lead,
          receivedAt: createdAt,
          text,
        }),
      }).then((res) => {
        if (!res.ok) throw new Error(`Webhook HTTP ${res.status}`);
      }),
    );
  }

  if (notifications.length > 0) {
    const settled = await Promise.allSettled(notifications);
    for (const item of settled) {
      if (item.status === "rejected") {
        console.error(JSON.stringify({ event: "lead_notify_warn", protocol, message: String(item.reason) }));
      }
    }
  }

  console.log(JSON.stringify({ event: "lead_saved", protocol, priority, score, service, stage, lang }));
  return json(200, { ok: true, protocol, priority }, origin, allowed);
}
