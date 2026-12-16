// Sugestão de idioma e lembrança da escolha explícita (ADR-0005, decisão 6).
// Nunca redireciona. Só grava em localStorage depois de um clique do visitante; sem cookies.
import { STORAGE_KEY, suggestFor } from "../lib/suggest.js";

const read = () => { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } };
const write = (value) => { try { localStorage.setItem(STORAGE_KEY, value); } catch { /* armazenamento bloqueado: segue sem lembrar */ } };

const box = document.querySelector("[data-lang-suggestion]");
if (box) {
  const wanted = suggestFor(navigator.languages ?? (navigator.language ? [navigator.language] : undefined), document.documentElement.lang, read());
  const option = wanted && box.querySelector(`[data-suggest="${wanted}"]`);
  if (option) {
    option.hidden = false;
    box.hidden = false;
  }
}

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const choose = target?.closest("[data-choose]");
  if (choose) write(choose.getAttribute("data-choose"));
  if (target?.closest("[data-dismiss]") && box) {
    write("pt-BR");
    box.hidden = true;
  }
});
