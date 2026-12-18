// Vercel Function de captação autônoma para marcic.tech (`api/lead.js`).
// Persistência garantida em Vercel Private Blob (`@vercel/blob`), normalização E.164, lead scoring B2B,
// protocolo MT-XXXXXX e disparo automático via WhatsApp Cloud API oficial da Meta (plus Resend/Webhook opcionais).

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
  "apps",
  "platforms",
  "migration",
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

function normalizePhoneE164(raw, lang = "pt-BR") {
  let digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0") && (digits.length === 11 || digits.length === 12)) {
    digits = digits.slice(1);
  }
  if ((digits.length === 10 || digits.length === 11) && (lang.startsWith("pt") || !digits.startsWith("55"))) {
    digits = `55${digits}`;
  }
  return /^[1-9]\d{9,14}$/.test(digits) ? digits : "";
}

function classifyContact({ whatsappE164, email, contact }) {
  if (whatsappE164) return "phone";
  if (email || looksLikeEmail(contact)) return "email";
  const digits = String(contact || "").replace(/\D/g, "");
  if (digits.length >= 8) return "phone";
  return "other";
}

function isCorporateEmail(email) {
  const domain = String(email || "").split("@")[1]?.toLowerCase() || "";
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

function computeScore({ service, stage, company, email, contact, contactType, summary }) {
  let score = 30;
  if (/operac|running|troca|replace|reemplaz|migra|urgent|now/i.test(stage)) {
    score += 25;
  } else if (/escopo|definid|scoped|plan|orcam|budget|new|improve/i.test(stage)) {
    score += 15;
  } else {
    score += 5;
  }

  if (company.length > 0) score += 15;

  const emailToCheck = email || (looksLikeEmail(contact) ? contact : "");
  if (emailToCheck && isCorporateEmail(emailToCheck)) score += 15;

  if (summary.length >= 80) {
    score += 15;
  } else if (summary.length >= 30) {
    score += 8;
  } else if (contactType === "phone" && summary.length > 0) {
    score += 5;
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

async function sendWhatsAppTemplate({ phoneNumberId, accessToken, apiVersion, to, templateName, languageCode, parameters }) {
  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: templateName,
        language: { code: languageCode },
        components: [
          {
            type: "body",
            parameters: parameters.map((text) => ({ type: "text", text: String(text || "").slice(0, 120) })),
          },
        ],
      },
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Meta Cloud API HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }
  return res.json().catch(() => ({}));
}

function formatSummaryText(lead) {
  return [
    `Novo diagnóstico recebido via marcic.tech (${lead.protocol})`,
    `Prioridade: ${lead.priority.toUpperCase()} (${lead.score}/100)`,
    "",
    `Serviço: ${lead.serviceLabel || lead.service}`,
    `Momento: ${lead.stageLabel || lead.stage}`,
    `Nome: ${lead.name}`,
    ...(lead.company ? [`Empresa: ${lead.company}`] : []),
    ...(lead.whatsapp ? [`WhatsApp: ${lead.whatsapp} (${lead.whatsappE164 || "formato livre"})`] : []),
    ...(lead.email ? [`E-mail: ${lead.email}`] : []),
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
      "Our engineering team has started reviewing your scenario and will follow up within 1 business day.",
      "",
      "Summary received:",
      `Service: ${lead.serviceLabel || lead.service}`,
      lead.summary,
    ].join("\n");
  }
  if (lead.lang.startsWith("es")) {
    return [
      `Hola, ${lead.name}.`,
      "",
      `Recibimos el resumen de tu proyecto en Marcic Tech (Protocolo: ${lead.protocol}).`,
      "Nuestro equipo técnico ya inició el análisis y te responderá en hasta 1 día hábil.",
      "",
      "Resumen enviado:",
      `Servicio: ${lead.serviceLabel || lead.service}`,
      lead.summary,
    ].join("\n");
  }
  return [
    `Olá, ${lead.name}!`,
    "",
    `Recebemos o resumo do seu projeto na Marcic Tech (Protocolo: ${lead.protocol}).`,
    "Nossa equipe técnica já iniciou a análise do seu cenário e retornará em até 1 dia útil.",
    "",
    "Resumo enviado:",
    `Serviço: ${lead.serviceLabel || lead.service}`,
    lead.summary,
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
  const rawContact = String(body.contact || "").trim().slice(0, 160);
  const rawWhatsapp = String(body.whatsapp || "").trim().slice(0, 40);
  const rawEmail = String(body.email || "").trim().slice(0, 160);

  const whatsapp = rawWhatsapp || (looksLikeEmail(rawContact) ? "" : rawContact);
  const email = looksLikeEmail(rawEmail) ? rawEmail : looksLikeEmail(rawContact) ? rawContact : "";
  const contact = whatsapp || email || rawContact;

  const summary = String(body.summary || "").trim().slice(0, 2000);
  const service = String(body.service || "general").trim().slice(0, 60) || "general";
  const serviceLabel = String(body.serviceLabel || "").trim().slice(0, 120);
  const stage = String(body.stage || "unknown").trim().slice(0, 60) || "unknown";
  const stageLabel = String(body.stageLabel || "").trim().slice(0, 120);
  const lang = String(body.lang || "pt-BR").trim().slice(0, 10) || "pt-BR";
  const page = String(body.page || "/").trim().slice(0, 200) || "/";
  const utm = sanitizeUtm(body.utm);
  const userAgent = (request.headers.get("user-agent") || "").trim().slice(0, 300);

  if (!name || contact.length < 3 || !summary) {
    return json(400, { ok: false, error: "Missing required fields" }, origin, allowed);
  }

  const whatsappE164 = normalizePhoneE164(whatsapp, lang);
  const contactType = classifyContact({ whatsappE164, email, contact });
  const { score, priority } = computeScore({ service, stage, company, email, contact, contactType, summary });
  const protocol = generateProtocol();
  const createdAt = new Date().toISOString();

  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || "";
  const waToken = process.env.WHATSAPP_ACCESS_TOKEN || "";
  const waApiVersion = process.env.WHATSAPP_API_VERSION || "v22.0";
  const waTemplateName = process.env.WHATSAPP_TEMPLATE_NAME || "marcic_lead_confirmation";
  const waTemplateLang = process.env.WHATSAPP_TEMPLATE_LANG || (lang.startsWith("en") ? "en_US" : lang.startsWith("es") ? "es" : "pt_BR");
  const waConfigured = Boolean(waPhoneId && waToken);

  const delivery = {
    whatsappLead: !whatsappE164 ? "no_phone" : waConfigured ? "pending" : "not_configured",
  };

  const lead = {
    protocol,
    createdAt,
    status: "new",
    priority,
    score,
    service,
    ...(serviceLabel ? { serviceLabel } : {}),
    stage,
    ...(stageLabel ? { stageLabel } : {}),
    name,
    company,
    whatsapp,
    whatsappE164,
    email,
    contact,
    contactType,
    summary,
    lang,
    page,
    utm,
    userAgent,
    delivery,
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

  const jobs = [];
  const text = formatSummaryText(lead);
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.LEAD_TO_EMAIL;
  const fromEmail = process.env.LEAD_FROM_EMAIL;
  const webhookUrl = process.env.CRM_WEBHOOK_URL;
  const webhookApiKey = process.env.CRM_WEBHOOK_API_KEY || "";
  const waOwnerPhone = normalizePhoneE164(process.env.WHATSAPP_OWNER_PHONE || "", "pt-BR");
  const waOwnerTemplate = process.env.WHATSAPP_OWNER_TEMPLATE_NAME || "";

  if (waConfigured && whatsappE164) {
    const firstName = name.split(/\s+/)[0] || name;
    const companyOrFallback = company || (lang.startsWith("en") ? "your team" : lang.startsWith("es") ? "tu empresa" : "sua empresa");
    const serviceDisplay = serviceLabel || service;
    jobs.push({
      key: "whatsappLead",
      run: sendWhatsAppTemplate({
        phoneNumberId: waPhoneId,
        accessToken: waToken,
        apiVersion: waApiVersion,
        to: whatsappE164,
        templateName: waTemplateName,
        languageCode: waTemplateLang,
        parameters: [firstName, companyOrFallback, protocol, serviceDisplay],
      }),
    });
  }

  if (waConfigured && waOwnerPhone && waOwnerTemplate) {
    jobs.push({
      key: "whatsappOwner",
      run: sendWhatsAppTemplate({
        phoneNumberId: waPhoneId,
        accessToken: waToken,
        apiVersion: waApiVersion,
        to: waOwnerPhone,
        templateName: waOwnerTemplate,
        languageCode: "pt_BR",
        parameters: [protocol, priority.toUpperCase(), name, whatsapp || email || contact, serviceLabel || service],
      }),
    });
  }

  if (resendKey && toEmail && fromEmail) {
    jobs.push({
      key: "emailOwner",
      run: sendResendEmail(resendKey, {
        from: fromEmail,
        to: [toEmail],
        subject: `[marcic.tech][${priority.toUpperCase()}] ${protocol} — ${serviceLabel || service} (${name})`,
        text,
        ...(email ? { reply_to: email } : {}),
      }),
    });

    if (email) {
      const replySubject = lang.startsWith("en")
        ? `Brief received (${protocol}) — Marcic Tech`
        : lang.startsWith("es")
          ? `Resumen recibido (${protocol}) — Marcic Tech`
          : `Recebemos seu diagnóstico (${protocol}) — Marcic Tech`;
      jobs.push({
        key: "emailLead",
        run: sendResendEmail(resendKey, {
          from: fromEmail,
          to: [email],
          subject: replySubject,
          text: autoReplyText(lead),
        }),
      });
    }
  }

  if (webhookUrl) {
    jobs.push({
      key: "webhook",
      run: fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(webhookApiKey ? { "x-make-apikey": webhookApiKey } : {}),
        },
        body: JSON.stringify({
          ...lead,
          receivedAt: createdAt,
          text,
        }),
      }).then((res) => {
        if (!res.ok) throw new Error(`Webhook HTTP ${res.status}`);
      }),
    });
  }

  if (jobs.length > 0) {
    const settled = await Promise.allSettled(jobs.map((j) => j.run));
    settled.forEach((item, idx) => {
      const key = jobs[idx].key;
      if (item.status === "fulfilled") {
        delivery[key] = "sent";
      } else {
        delivery[key] = `error: ${String(item.reason).slice(0, 120)}`;
        console.error(JSON.stringify({ event: "lead_notify_warn", key, protocol, message: String(item.reason) }));
      }
    });

    try {
      await put(pathname, JSON.stringify({ ...lead, delivery }, null, 2), {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
        allowOverwrite: true,
      });
    } catch (err) {
      console.error(JSON.stringify({ event: "lead_delivery_update_warn", protocol, message: String(err) }));
    }
  }

  console.log(JSON.stringify({ event: "lead_saved", protocol, priority, score, service, stage, lang, delivery }));
  return json(200, { ok: true, protocol, priority, whatsappQueued: Boolean(waConfigured && whatsappE164) }, origin, allowed);
}
