// Funil interativo de diagnóstico (captação autônoma com zero armazenamento local).
// Opera em 2 modos:
// 1) Automático via endpoint serverless (`<meta name="marcic-lead" content="https://...">`), com fallback imediato para o modo 2 se offline.
// 2) Modo estático 100% funcional: monta o briefing estruturado e oferece envio em 1 clique por WhatsApp, E-mail ou Cópia.

function readUtm() {
  const params = new URLSearchParams(window.location.search);
  const utm = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
    const val = params.get(key);
    if (val) utm[key] = val;
  }
  return utm;
}

function buildWhatsappUrl(base, text) {
  return `https://wa.me/${base}?text=${encodeURIComponent(text)}`;
}

function buildMailtoUrl(email, subject, body) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function initLeadFunnel(root = document) {
  const hub = root.querySelector("[data-lead-hub]");
  if (!hub) return;

  const form = hub.querySelector("[data-diag-form]");
  const step1 = hub.querySelector("[data-diag-step='1']");
  const step2 = hub.querySelector("[data-diag-step='2']");
  const result = hub.querySelector("[data-diag-result]");
  const indicators = [...hub.querySelectorAll("[data-step-indicator]")];
  const nextBtn = hub.querySelector("[data-diag-next]");
  const backBtn = hub.querySelector("[data-diag-back]");
  const resetBtn = hub.querySelector("[data-diag-reset]");
  const errorBox = hub.querySelector("[data-diag-error]");
  const summaryEl = hub.querySelector("[data-diag-summary]");
  const titleEl = hub.querySelector("[data-diag-result-title]");
  const leadEl = hub.querySelector("[data-diag-result-lead]");
  const waBtn = hub.querySelector("[data-diag-wa]");
  const mailBtn = hub.querySelector("[data-diag-mail]");
  const copyBtn = hub.querySelector("[data-diag-copy]");
  const statusEl = hub.querySelector("[data-diag-status]");

  const metaEndpoint = root.querySelector('meta[name="marcic-lead"]')?.getAttribute("content") || "";
  const whatsappNumber = hub.getAttribute("data-whatsapp") || "";
  const emailAddress = hub.getAttribute("data-email") || "";
  const lang = document.documentElement.lang || "pt-BR";
  const labelService = hub.getAttribute("data-label-service") || "Service";
  const labelStage = hub.getAttribute("data-label-stage") || "Stage";
  const labelName = hub.getAttribute("data-label-name") || "Name";
  const labelCompany = hub.getAttribute("data-label-company") || "Company";
  const labelContact = hub.getAttribute("data-label-contact") || "Contact";
  const labelSummary = hub.getAttribute("data-label-summary") || "Summary";
  const mailSubject = hub.getAttribute("data-mail-subject") || "Project inquiry";
  const msgSentTitle = hub.getAttribute("data-sent-title") || "";
  const msgSentLead = hub.getAttribute("data-sent-lead") || "";
  const msgReadyTitle = hub.getAttribute("data-ready-title") || "";
  const msgReadyLead = hub.getAttribute("data-ready-lead") || "";
  const msgCopied = hub.getAttribute("data-copied") || "Copied";
  const msgMissing = hub.getAttribute("data-missing-error") || "Please fill in the required fields.";

  function setStep(num) {
    if (step1) step1.hidden = num !== 1;
    if (step2) step2.hidden = num !== 2;
    if (result) result.hidden = num !== 3;
    if (form) form.hidden = num === 3;
    for (const ind of indicators) {
      ind.setAttribute("data-active", String(Number(ind.getAttribute("data-step-indicator")) === num));
    }
    if (errorBox) errorBox.hidden = true;
  }

  function selectedLabel(name) {
    const checked = form?.querySelector(`input[name="${name}"]:checked`);
    return {
      value: checked ? checked.value : "",
      label: checked ? checked.getAttribute("data-label") || checked.value : "",
    };
  }

  function formatSummary(data) {
    const lines = [
      `${labelService}: ${data.serviceLabel}`,
      `${labelStage}: ${data.stageLabel}`,
      `${labelName}: ${data.name}`,
    ];
    if (data.company) lines.push(`${labelCompany}: ${data.company}`);
    lines.push(`${labelContact}: ${data.contact}`);
    lines.push(`${labelSummary}: ${data.summary}`);
    return lines.join("\n");
  }

  function showResult(text, sentOnline) {
    if (summaryEl) summaryEl.textContent = text;
    if (titleEl) titleEl.textContent = sentOnline ? msgSentTitle : msgReadyTitle;
    if (leadEl) leadEl.textContent = sentOnline ? msgSentLead : msgReadyLead;
    if (waBtn && whatsappNumber) waBtn.setAttribute("href", buildWhatsappUrl(whatsappNumber, text));
    if (mailBtn && emailAddress) mailBtn.setAttribute("href", buildMailtoUrl(emailAddress, `${mailSubject}: ${selectedLabel("service").label}`, text));
    setStep(3);
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      setStep(2);
      const nameInput = form?.querySelector('input[name="name"]');
      if (nameInput) nameInput.focus();
    });
  }

  if (backBtn) {
    backBtn.addEventListener("click", () => setStep(1));
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      setStep(1);
      if (statusEl) statusEl.textContent = "";
    });
  }

  if (copyBtn && summaryEl) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(summaryEl.textContent || "");
        if (statusEl) statusEl.textContent = msgCopied;
      } catch {
        if (statusEl) statusEl.textContent = summaryEl.textContent ? msgReadyLead : "";
      }
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const honeypot = form.querySelector('input[name="website"]')?.value?.trim();
      if (honeypot) return;

      const name = form.querySelector('input[name="name"]')?.value?.trim() || "";
      const company = form.querySelector('input[name="company"]')?.value?.trim() || "";
      const contact = form.querySelector('input[name="contact"]')?.value?.trim() || "";
      const summary = form.querySelector('textarea[name="summary"]')?.value?.trim() || "";

      if (!name || !contact || !summary) {
        if (errorBox) {
          errorBox.textContent = msgMissing;
          errorBox.hidden = false;
        }
        return;
      }

      const svc = selectedLabel("service");
      const stg = selectedLabel("stage");
      let text = formatSummary({
        serviceLabel: svc.label,
        stageLabel: stg.label,
        name,
        company,
        contact,
        summary,
      });

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      let sentOnline = false;
      if (metaEndpoint) {
        try {
          const res = await fetch(metaEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              service: svc.value,
              stage: stg.value,
              name,
              company,
              contact,
              summary,
              lang,
              page: window.location.pathname,
              utm: readUtm(),
            }),
          });
          const payload = await res.json().catch(() => null);
          if (res.ok && payload && payload.ok) {
            sentOnline = true;
            if (typeof payload.protocol === "string" && payload.protocol) {
              const prefix = lang.startsWith("en") ? "Reference" : "Protocolo";
              text = `${prefix}: ${payload.protocol}\n${text}`;
            }
          }
        } catch {
          sentOnline = false;
        }
      }

      if (submitBtn) submitBtn.disabled = false;
      showResult(text, sentOnline);
    });
  }

  // Barra rápida do Hero: pré-seleciona serviço + momento, avança para etapa 2 e foca no nome.
  const quickForm = root.querySelector("[data-quick-diag]");
  if (quickForm) {
    quickForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sVal = quickForm.querySelector('select[name="servico"]')?.value;
      const stVal = quickForm.querySelector('select[name="momento"]')?.value;
      if (sVal) {
        const radio = form?.querySelector(`input[name="service"][value="${sVal}"]`);
        if (radio) radio.checked = true;
      }
      if (stVal) {
        const radio = form?.querySelector(`input[name="stage"][value="${stVal}"]`);
        if (radio) radio.checked = true;
      }
      setStep(2);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      hub.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      const nameInput = form?.querySelector('input[name="name"]');
      if (nameInput) nameInput.focus({ preventScroll: true });
    });
  }
}

if (typeof document !== "undefined") {
  initLeadFunnel(document);
}
