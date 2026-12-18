// Imagens de compartilhamento 1200×630 (ADR-0012, FR-085): uma por marca/página-chave e idioma, em `public/img/og/`.
// Compõe o cartão em Chrome headless com as MESMAS fontes e cores dos sites (lidas dos temas), e grava JPEG ≤ 200 KB
// via sharp. Roda só no computador de quem muda a identidade ou o texto; a saída é versionada, então build e CI não
// precisam de navegador. O texto vem do conteúdo aprovado de cada página (kicker + título do herói).
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { parse } from "yaml";
import { FILE_COLORS, symbolSvg } from "../../packages/ui/src/brand/symbols.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LANGS = [["pt-BR", "pt"], ["en", "en"], ["es", "es"]];
const MAX_BYTES = 200 * 1024;
const W = 1200, H = 630;

const font = (pkg, file) => pathToFileURL(join(root, "node_modules", pkg, "files", file)).href;
const THEMES = {
  tech: {
    css: `@font-face{font-family:"Serif";src:url("${font("@fontsource/instrument-serif", "instrument-serif-latin-400-normal.woff2")}")}
@font-face{font-family:"Serif";font-style:italic;src:url("${font("@fontsource/instrument-serif", "instrument-serif-latin-400-italic.woff2")}")}
@font-face{font-family:"Sans";font-weight:100 1000;src:url("${font("@fontsource-variable/dm-sans", "dm-sans-latin-wght-normal.woff2")}")}
:root{--bg:#0c0b16;--ink:#f6f2ea;--muted:#b5b0c7;--accent:#eab875;--rule:#26233d;--head:"Serif",Georgia,serif;--body:"Sans",system-ui,sans-serif;--hw:400}`,
  },
  games: {
    css: `@font-face{font-family:"Head";font-weight:200 800;src:url("${font("@fontsource-variable/bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2")}")}
@font-face{font-family:"Body";font-weight:300 900;src:url("${font("@fontsource-variable/figtree", "figtree-latin-wght-normal.woff2")}")}
:root{--bg:#120a33;--ink:#ffffff;--muted:#cfc4ff;--accent:#ff4f9a;--rule:#4b36a8;--head:"Head",system-ui,sans-serif;--body:"Body",system-ui,sans-serif;--hw:800}`,
  },
};

const CARDS = [
  { key: "tech", brand: "tech", content: "sites/tech/src/content/home/{lang}/home.yaml", art: null },
  { key: "service-apps", brand: "tech", content: "sites/tech/src/content/services/{lang}/aplicativos.yaml", art: null },
  { key: "service-sites", brand: "tech", content: "sites/tech/src/content/services/{lang}/sites.yaml", art: null },
  { key: "service-platforms", brand: "tech", content: "sites/tech/src/content/services/{lang}/sistemas-online.yaml", art: null },
  { key: "service-migration", brand: "tech", content: "sites/tech/src/content/services/{lang}/troca-de-sistemas.yaml", art: null },
  { key: "case-picoorb", brand: "tech", content: "sites/tech/src/content/cases/{lang}/picoorb.yaml", art: null },
  { key: "games", brand: "games", content: "sites/games/src/content/home/{lang}/home.yaml", art: ["pico-512.webp"] },
  { key: "picoorb", brand: "games", content: "sites/games/src/content/picoorb/{lang}/picoorb.yaml", art: ["orrix-512.webp", "pico-512.webp"] },
];

const ALT = JSON.parse(readFileSync(join(root, "packages/ui/src/seo/og-alt.json"), "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// `*trecho*` no YAML vira ênfase (itálico/cor), como nas páginas.
const emphasize = (s) => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");
const dataUri = async (rel) => `data:image/png;base64,${(await sharp(join(root, "sites/games/public/img/characters", rel)).resize({ height: 440 }).png().toBuffer()).toString("base64")}`;

async function html(card, lang) {
  const data = parse(readFileSync(join(root, card.content.replace("{lang}", lang)), "utf8"));
  const theme = THEMES[card.brand];
  const symbol = symbolSvg(card.brand, "a", FILE_COLORS[card.brand], { size: 88 });
  const art = card.art ? await Promise.all(card.art.map(dataUri)) : [];
  const kicker = data.hero.kicker ?? data.state?.label ?? "";
  const brandHtml = card.brand === "tech" ? `Marcic <em>Tech</em>` : "Marcic Games";
  const host = card.brand === "tech" ? "marcic.tech" : "games.marcic.tech";
  return `<!doctype html><meta charset="utf-8"><style>${theme.css}
*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px}
body{background:var(--bg);color:var(--ink);font-family:var(--body);display:flex;flex-direction:column;justify-content:space-between;padding:56px 72px;overflow:hidden;position:relative}
${card.brand === "tech" ? `body{background:radial-gradient(ellipse 68% 60% at 78% 18%,rgb(234 184 117 / .18) 0%,transparent 62%),radial-gradient(ellipse 52% 48% at 20% 85%,rgb(127 216 207 / .12) 0%,transparent 60%),#0c0b16}` : ""}
${card.brand === "games" ? `body{background:radial-gradient(ellipse at 78% 38%,#2a1470 0%,#120a33 62%)}` : ""}
.top{display:flex;align-items:center;gap:20px;font-family:${card.brand === "tech" ? "var(--head)" : "var(--body)"};font-size:${card.brand === "tech" ? "38px" : "30px"};font-weight:${card.brand === "tech" ? "400" : "600"};letter-spacing:.01em}
.top span em{font-style:normal;color:var(--accent)}
.top svg{width:64px;height:64px}
.main{max-width:${art.length === 2 ? 440 : art.length === 1 ? 660 : 960}px;position:relative;z-index:1}
.kicker{font-size:24px;text-transform:uppercase;letter-spacing:.14em;color:var(--muted);margin-bottom:22px}
h1{font-family:var(--head);font-weight:var(--hw);font-size:${art.length === 2 ? 84 : art.length === 1 ? 62 : 92}px;line-height:1.06;letter-spacing:-.01em}
h1 em{color:var(--accent);font-style:${card.brand === "tech" ? "italic" : "normal"}}
.foot{display:flex;justify-content:space-between;border-top:2px solid var(--rule);padding-top:20px;font-size:26px;color:var(--muted);position:relative;z-index:1}
.art{position:absolute;right:48px;bottom:84px;display:flex;align-items:flex-end;gap:0;z-index:0}
.art img{height:400px;filter:drop-shadow(0 24px 28px rgb(0 0 0 / .45))}
.art img+img{margin-left:-60px;height:350px}
</style>
<div class="top">${symbol}<span>${brandHtml}</span></div>
<div class="main">${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ""}<h1>${emphasize(data.hero.title)}</h1></div>
<div class="art">${art.map((u) => `<img src="${u}" alt="">`).join("")}</div>
<div class="foot"><span>${host}</span><span>${lang === "pt-BR" ? "Português" : lang === "en" ? "English" : "Español"}</span></div>`;
}

async function jpegUnderBudget(png) {
  for (const quality of [88, 82, 76, 70, 62, 54]) {
    const out = await sharp(png).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (out.length <= MAX_BYTES) return out;
  }
  throw new Error("cartão acima de 200 KB mesmo com qualidade 54");
}

function findChrome() {
  const found = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].filter(Boolean).find((p) => existsSync(p));
  if (!found) throw new Error("Chrome não encontrado: defina CHROME_PATH.");
  return found;
}

const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--no-sandbox", "--allow-file-access-from-files"] });
const tmp = mkdtempSync(join(tmpdir(), "og-"));
try {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  for (const card of CARDS) {
    const outDir = join(root, "sites", card.brand, "public", "img", "og");
    mkdirSync(outDir, { recursive: true });
    for (const [lang, code] of LANGS) {
      const file = join(tmp, `${card.key}-${code}.html`);
      writeFileSync(file, await html(card, lang));
      await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const png = await page.screenshot({ type: "png" });
      const jpg = await jpegUnderBudget(png);
      writeFileSync(join(outDir, `${card.key}-${code}.jpg`), jpg);
      console.log(`${card.brand}/img/og/${card.key}-${code}.jpg  ${(jpg.length / 1024).toFixed(0)} KB`);
    }
  }
} finally {
  await browser.close();
}
