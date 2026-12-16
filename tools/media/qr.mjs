// Gera os QR codes da página "Baixar" do PicoOrb, um por campanha (ADR-0013). Offline, em SVG, sem terceiros.
// A URL de cada QR carrega as UTM da campanha; a lista vive em qr-campaigns.json. Uso: node qr.mjs
import qrcode from "qrcode-generator";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(here, "qr-campaigns.json"), "utf8"));
const out = join(here, "..", "..", "sites", "games", "public", "img", "qr");
mkdirSync(out, { recursive: true });

/** URL de destino de uma campanha. Exportada para os testes e para o guia de medição. */
export function campaignUrl(c, cfg = config) {
  const u = new URL(cfg.path, cfg.origin);
  u.searchParams.set("utm_source", c.source);
  u.searchParams.set("utm_medium", c.medium);
  u.searchParams.set("utm_campaign", c.campaign);
  return u.href;
}

/** SVG do QR: preto sobre branco com zona de silêncio de 4 módulos (exigida pelos leitores). */
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function qrSvg(url, title) {
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  const quiet = 4;
  const size = n + quiet * 2;
  let path = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) if (qr.isDark(r, c)) path += `M${c + quiet} ${r + quiet}h1v1h-1z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size * 4}" height="${size * 4}" shape-rendering="crispEdges" role="img"><title>${esc(title)}</title><rect width="${size}" height="${size}" fill="#ffffff"/><path d="${path}" fill="#000000"/></svg>\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const c of config.campaigns) {
    const url = campaignUrl(c);
    writeFileSync(join(out, `${c.id}.svg`), qrSvg(url, `QR code: ${url}`));
    console.log(`${c.id}.svg -> ${url}`);
  }
}
