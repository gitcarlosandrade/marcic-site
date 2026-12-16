// Destaca a loja do aparelho na página "Baixar". Só muda o visual e mostra o rótulo; sem redirecionar nem gravar nada.
import { storeForDevice } from "../lib/device.js";

const store = storeForDevice(navigator.userAgent, navigator.maxTouchPoints);
if (store) {
  const mine = document.querySelector(`[data-store="${store}"]`);
  if (mine) {
    mine.setAttribute("data-yours", "true");
    const label = mine.querySelector("[data-yours-label]");
    if (label) label.removeAttribute("hidden");
  }
}
