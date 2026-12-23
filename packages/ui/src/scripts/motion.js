// Camada de movimento (R-05). Só melhora a página: sem este script, ou com `prefers-reduced-motion: reduce`,
// tudo aparece completo e parado. Sem estilos em linha no HTML (a CSP os bloqueia): o script só ajusta
// variáveis CSS e `transform` pelo CSSOM, que a CSP permite. Ouvintes de rolagem são `passive`.
import { MOTION_KEY, advance, boostSpeed, decaySpeed, openProgress, orbPoint, scrolledRatio } from "../lib/motion.js";

const root = document.documentElement;
const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
const readPref = () => { try { return localStorage.getItem(MOTION_KEY); } catch { return null; } };
const writePref = (value) => { try { localStorage.setItem(MOTION_KEY, value); } catch { /* armazenamento bloqueado: segue sem lembrar */ } };

/* ---------- Entradas: marcam .in quando o bloco aparece na tela (o CSS só esconde com JS e sem "reduzir") ---------- */
const revealables = [...document.querySelectorAll("[data-split], [data-reveal], [data-reveal-line]")];
document.querySelectorAll("[data-split]").forEach((title) => {
  title.querySelectorAll(".w > span").forEach((word, i) => word.style.setProperty("--i", String(i)));
});
document.querySelectorAll("[data-reveal-line] > *").forEach((item, i) => item.style.setProperty("--k", String(i)));
const show = (el) => el.classList.add("in");
if (reduceQuery.matches || !("IntersectionObserver" in window)) {
  revealables.forEach(show);
} else {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) { show(entry.target); io.unobserve(entry.target); }
    }
  }, { threshold: 0.08 });
  revealables.forEach((el) => io.observe(el));
}

/* ---------- Daylight tonal morphing: observa [data-band-tone] e atualiza html[data-tone] ---------- */
const toneBands = [...document.querySelectorAll("[data-band-tone]")];
if (toneBands.length) {
  const setTone = (tone) => { if (tone) root.dataset.tone = tone; };
  setTone(toneBands[0].dataset.bandTone);
  if ("IntersectionObserver" in window) {
    const toneObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setTone(entry.target.dataset.bandTone);
      }
    }, { rootMargin: "-42% 0px -42% 0px" });
    toneBands.forEach((band) => toneObserver.observe(band));
  }
}

/* ---------- Rolagem: barra de progresso e abertura das telas (um único ouvinte, uma conta por quadro) ---------- */
const bar = document.querySelector("[data-scroll-progress]");
const fans = [...document.querySelectorAll("[data-phone-fan]")];
const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
let scrollQueued = false;
function onScroll() {
  if (scrollQueued || reduceQuery.matches) return;
  scrollQueued = true;
  requestAnimationFrame(() => {
    scrollQueued = false;
    if (bar) bar.style.transform = `scaleX(${scrolledRatio(scrollY, root.scrollHeight, innerHeight).toFixed(4)})`;
    for (const fan of fans) {
      const span = fan.getAttribute("data-phone-fan") === "row" ? 0.9 : 0.8;
      fan.style.setProperty("--p", openProgress(fan.getBoundingClientRect().top, innerHeight, span).toFixed(3));
    }
    for (const p of parallaxEls) {
      p.style.setProperty("--p", openProgress(p.getBoundingClientRect().top, innerHeight, 1.4).toFixed(3));
    }
  });
}
if (bar || fans.length || parallaxEls.length) {
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  onScroll();
}

/* ---------- Duelo do orbe: um laço só, ativo apenas com a cena visível, a aba em primeiro plano e sem pausa ---------- */
const duel = document.querySelector("[data-orb-duel]");
const toggle = document.querySelector("[data-motion-toggle]");
let paused = readPref() === "paused";
let visible = true;
let loopId = 0;

function setPaused(next, remember) {
  paused = next;
  root.classList.toggle("motion-paused", paused);
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.textContent = toggle.getAttribute(paused ? "data-label-resume" : "data-label-pause");
  }
  if (remember) writePref(paused ? "paused" : "running");
  syncLoop();
}

let syncLoop = () => {};
if (duel) {
  const stage = duel.querySelector(".orb-duel__stage");
  const orb = duel.querySelector("[data-orb]");
  const burstEl = duel.querySelector("[data-orb-burst]");
  const pico = duel.querySelector("[data-duel-pico]");
  const boss = duel.querySelector("[data-duel-boss]");
  const hitsEl = duel.querySelector("[data-hits]");
  let hits = 0, speed = 1, t = 0, dir = 1, last = 0, burstTimer = 0;
  let origin = { x: 0, y: 0 }, a = { x: 0, y: 0 }, b = { x: 0, y: 0 }, arc = 0;

  // Posições medidas uma vez (e quando o tamanho muda), não a cada quadro.
  const measure = () => {
    // O CSS centra o orbe com `translate: -50% -50%` (propriedade à parte, que offsetLeft/offsetTop ignoram):
    // left/top já são o CENTRO visual dele.
    origin = { x: orb.offsetLeft, y: orb.offsetTop };
    a = { x: pico.offsetLeft + pico.offsetWidth * 0.84, y: pico.offsetTop + pico.offsetHeight * 0.42 };
    b = { x: boss.offsetLeft + boss.offsetWidth * 0.16, y: boss.offsetTop + boss.offsetHeight * 0.42 };
    arc = Math.min(170, stage.offsetHeight * 0.3);
  };
  const place = () => {
    const p = orbPoint(t, dir, a, b, arc);
    orb.style.transform = `translate(${(p.x - origin.x).toFixed(1)}px, ${(p.y - origin.y).toFixed(1)}px)`;
  };
  const bump = (el) => {
    el.classList.remove("is-hit");
    void el.offsetWidth;
    el.classList.add("is-hit");
  };
  const frame = (now) => {
    loopId = 0;
    if (reduceQuery.matches || paused || !visible || document.hidden) return;
    const dt = Math.min(64, last ? now - last : 16);
    last = now;
    speed = decaySpeed(speed, dt);
    t = advance(t, dt, speed);
    if (t >= 1) {
      t = 0;
      bump(dir > 0 ? boss : pico);
      dir = -dir;
      hits += 1;
      if (hitsEl) hitsEl.textContent = String(hits);
    }
    orb.style.filter = `brightness(${(1 + (speed - 1) * 0.4).toFixed(2)})`;
    place();
    loopId = requestAnimationFrame(frame);
  };
  syncLoop = () => {
    const run = !reduceQuery.matches && !paused && visible && !document.hidden;
    if (run && !loopId) { last = 0; loopId = requestAnimationFrame(frame); }
    if (!run && loopId) { cancelAnimationFrame(loopId); loopId = 0; }
  };

  measure();
  if ("ResizeObserver" in window) new ResizeObserver(() => { measure(); if (!reduceQuery.matches && (hits > 0 || t > 0)) place(); }).observe(stage);
  addEventListener("load", measure);
  if ("IntersectionObserver" in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; syncLoop(); }).observe(duel);
  document.addEventListener("visibilitychange", syncLoop);
  orb.addEventListener("click", () => {
    speed = boostSpeed(speed);
    hits += 1;
    if (hitsEl) hitsEl.textContent = String(hits);
    if (t > 0.12 && t < 0.88) {
      dir = -dir;
      t = 1 - t;
    }
    orb.classList.remove("is-boost");
    void orb.offsetWidth;
    orb.classList.add("is-boost");
    if (burstEl) {
      burstEl.textContent = burstEl.dataset.burstLabel || "+50% FAST!";
      burstEl.classList.remove("is-burst");
      void burstEl.offsetWidth;
      burstEl.classList.add("is-burst");
      clearTimeout(burstTimer);
      burstTimer = setTimeout(() => {
        burstEl.classList.remove("is-burst");
        burstEl.textContent = "";
      }, 720);
    }
  });
  orb.addEventListener("animationend", () => orb.classList.remove("is-boost"));
  stage.addEventListener("pointermove", (e) => {
    if (reduceQuery.matches || paused) return;
    const r = stage.getBoundingClientRect();
    duel.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2));
    duel.style.setProperty("--my", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(2));
  });
  stage.addEventListener("pointerleave", () => { duel.style.setProperty("--mx", "0"); duel.style.setProperty("--my", "0"); });
  pico.addEventListener("animationend", () => pico.classList.remove("is-hit"));
  boss.addEventListener("animationend", () => boss.classList.remove("is-hit"));
}

/* ---------- Seleção interativa dos chefes: troca o oponente no duelo e o tema da arena ---------- */
const bossButtons = [...document.querySelectorAll("[data-boss-select]")];
if (bossButtons.length) {
  const world = document.querySelector("[data-world='picoorb']");
  const bossImg = duel?.querySelector("[data-duel-boss]");
  for (const btn of bossButtons) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.bossSelect;
      const src = btn.dataset.bossSrc;
      const name = btn.dataset.bossName;
      for (const other of bossButtons) other.setAttribute("aria-pressed", String(other === btn));
      if (duel && id) duel.dataset.arena = id;
      if (world && id) world.setAttribute("data-arena", id);
      if (bossImg && src) {
        if (bossImg.getAttribute("src") !== src) {
          bossImg.removeAttribute("srcset");
          bossImg.src = src;
        }
        if (name) bossImg.alt = name;
        bossImg.classList.remove("is-hit");
        void bossImg.offsetWidth;
        bossImg.classList.add("is-hit");
      }
    });
  }
}

/* ---------- Botão de pausa: só aparece quando há movimento para pausar ---------- */
function applyReduce() {
  const reduced = reduceQuery.matches;
  if (toggle) toggle.hidden = reduced || !duel;
  root.classList.toggle("motion-paused", !reduced && paused);
  if (reduced) {
    if (duel) duel.querySelector("[data-orb]").style.transform = "";
    if (bar) bar.style.transform = "scaleX(0)";
    fans.forEach((fan) => fan.style.removeProperty("--p"));
    parallaxEls.forEach((p) => p.style.removeProperty("--p"));
    revealables.forEach(show);
  } else {
    onScroll();
  }
  syncLoop();
}
if (toggle) toggle.addEventListener("click", () => setPaused(!paused, true));
reduceQuery.addEventListener("change", applyReduce);
if (paused) setPaused(true, false);
applyReduce();

/* ---------- Seletor de idioma discreto: fecha ao clicar fora ou apertar Esc ---------- */
const langDrops = [...document.querySelectorAll("details.lang-drop")];
if (langDrops.length) {
  document.addEventListener("click", (e) => {
    for (const d of langDrops) if (d.open && !d.contains(e.target)) d.open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") for (const d of langDrops) d.open = false;
  });
}
