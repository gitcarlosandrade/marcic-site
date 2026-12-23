// Controles interativos da Bancada de Clareza (switches e abas WAI-ARIA sem estilos em linha).

function initTabs(container) {
  const tabs = [...container.querySelectorAll('[role="tab"]')];
  const panels = [...container.querySelectorAll('[role="tabpanel"]')];
  if (!tabs.length || !panels.length) return;

  function activate(index, moveFocus) {
    const clamped = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      const active = i === clamped;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      const targetId = tab.getAttribute("aria-controls");
      const panel = panels.find((p) => p.id === targetId);
      if (panel) panel.hidden = !active;
    });
    if (moveFocus) tabs[clamped].focus();
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activate(idx, false));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); activate(idx + 1, true); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); activate(idx - 1, true); }
      else if (e.key === "Home") { e.preventDefault(); activate(0, true); }
      else if (e.key === "End") { e.preventDefault(); activate(tabs.length - 1, true); }
    });
  });
}

function initClarityToggle(root = document) {
  const section = root.querySelector("[data-clarity-section]");
  const toggle = section?.querySelector("[data-clarity-toggle]");
  if (!section || !toggle) return;

  const buttons = [...toggle.querySelectorAll("[data-clarity-btn]")];
  const panels = [...section.querySelectorAll("[data-clarity-panel]")];

  function setMode(mode) {
    section.setAttribute("data-clarity-mode", mode);
    buttons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.clarityBtn === mode));
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.clarityPanel !== mode;
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.clarityBtn;
      if (mode) setMode(mode);
    });
  });
}

if (typeof document !== "undefined") {
  initClarityToggle(document);
  document.querySelectorAll("[data-bench-tabs], [data-service-tabs]").forEach(initTabs);
}
