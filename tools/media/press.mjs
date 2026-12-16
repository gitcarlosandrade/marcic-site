// Gera os arquivos do kit de imprensa do PicoOrb (ADR-0013, FR-095) em sites/games/public/press/picoorb/.
// Lê os originais do projeto do jogo (SOMENTE LEITURA). Uso: node press.mjs <assets/images> <iphone69>
// Requer o ffmpeg. Orçamento: cada captura ≤ 340 KB, cada arte ≤ 700 KB, kit inteiro ≤ 10 MB.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const [imagesDir, shotsDir] = process.argv.slice(2);
if (!imagesDir || !shotsDir || !existsSync(imagesDir) || !existsSync(shotsDir)) {
  console.error("Uso: node press.mjs <assets/images do jogo> <store_assets/.../iphone69>");
  process.exit(2);
}
const root = join(here, "..", "..");
const out = join(root, "sites", "games", "public", "press", "picoorb");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const characters = JSON.parse(readFileSync(join(here, "characters.json"), "utf8")).characters;
const SCENES = ["01_duelo", "02_chefes", "03_dourada", "04_slowmo", "05_vitoria", "06_arenas"];
const LANGS = { "pt-BR": "pt", en: "en", es: "es" };
const SHOT_MAX = 340 * 1024, ART_MAX = 700 * 1024, TOTAL_MAX = 10 * 1024 * 1024;
const files = [];

const ff = (args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);

for (const scene of SCENES) {
  for (const [lang, code] of Object.entries(LANGS)) {
    const file = `picoorb-captura-${scene.slice(3)}-${code}.jpg`;
    const input = join(shotsDir, `${scene}_${code}.png`);
    if (!existsSync(input)) throw new Error(`Falta o original: ${input}`);
    for (let q = 3; ; q += 2) {
      ff(["-i", input, "-vf", "scale=1080:-2", "-q:v", String(q), join(out, file)]);
      const bytes = statSync(join(out, file)).size;
      if (bytes <= SHOT_MAX) { files.push({ file, kind: "screenshot", scene, lang, type: "JPEG", bytes, width: 1080, height: 2346 }); break; }
      if (q > 12) throw new Error(`${file} passou de ${SHOT_MAX} bytes mesmo com qualidade baixa`);
    }
  }
}
for (const c of characters) {
  const file = `picoorb-${c.id}.png`;
  const input = join(imagesDir, c.source);
  if (!existsSync(input)) throw new Error(`Falta o original: ${input}`);
  for (let w = 640; ; w -= 64) {
    ff(["-i", input, "-vf", `scale=${w}:-2`, join(out, file)]);
    const bytes = statSync(join(out, file)).size;
    if (bytes <= ART_MAX) { files.push({ file, kind: "character", id: c.id, name: c.name, alt: c.alt, type: "PNG", bytes, width: w }); break; }
    if (w <= 384) throw new Error(`${file} passou de ${ART_MAX} bytes`);
  }
}
const emblemSource = join(imagesDir, "splash_emblem.png");
ff(["-i", emblemSource, "-vf", "scale=512:-2", join(out, "picoorb-emblema.png")]);
files.push({ file: "picoorb-emblema.png", kind: "emblem", type: "PNG", bytes: statSync(join(out, "picoorb-emblema.png")).size, width: 512 });
copyFileSync(join(root, "sites", "games", "public", "favicon.svg"), join(out, "marcic-games-simbolo.svg"));
files.push({ file: "marcic-games-simbolo.svg", kind: "symbol", type: "SVG", bytes: statSync(join(out, "marcic-games-simbolo.svg")).size });

const total = files.reduce((n, f) => n + f.bytes, 0);
if (total > TOTAL_MAX) throw new Error(`O kit tem ${(total / 1048576).toFixed(1)} MB; o teto é 10 MB`);
writeFileSync(join(out, "manifest.json"), JSON.stringify({ totalBytes: total, files }, null, 2) + "\n");
console.log(`${files.length} arquivos, ${(total / 1048576).toFixed(2)} MB`);
