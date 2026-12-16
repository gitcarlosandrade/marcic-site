// Gera as capturas de tela leves do PicoOrb para a web (ADR-0004).
// Lê os originais do projeto do jogo (SOMENTE LEITURA; nunca entram neste repositório) e grava WebP
// em duas larguras em sites/games/public/img/picoorb/. Uso: node build.mjs <pasta iphone69>
// Requer o ffmpeg com libwebp instalado na máquina.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = process.argv[2];
if (!source || !existsSync(source)) {
  console.error("Uso: node build.mjs <pasta com os originais (ex.: .../store_assets/final/iphone69)>");
  process.exit(2);
}
const out = join(here, "..", "..", "sites", "games", "public", "img", "picoorb");
mkdirSync(out, { recursive: true });

const SCENES = ["01_duelo", "02_chefes", "03_dourada", "04_slowmo", "05_vitoria", "06_arenas"];
const LANGS = ["pt", "en", "es"];
const TECH_SCENES = ["01_duelo", "02_chefes", "05_vitoria"];
const WIDTHS = [360, 720];
const MAX_BYTES = 200 * 1024;

const manifest = [];
for (const scene of SCENES) {
  for (const lang of LANGS) {
    const input = join(source, `${scene}_${lang}.png`);
    if (!existsSync(input)) throw new Error(`Falta o original: ${input}`);
    for (const width of WIDTHS) {
      const file = `${scene}_${lang}_${width}.webp`;
      const target = join(out, file);
      let quality = 80;
      for (;;) {
        execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", input, "-vf", `scale=${width}:-2`, "-c:v", "libwebp", "-quality", String(quality), "-compression_level", "6", target]);
        const bytes = statSync(target).size;
        if (bytes <= MAX_BYTES || quality <= 40) {
          if (bytes > MAX_BYTES) throw new Error(`${file} passou de 200 KB mesmo com qualidade ${quality}`);
          manifest.push({ file, width, scene, lang, bytes });
          break;
        }
        quality -= 8;
      }
    }
  }
}
// A Tech mostra três telas do PicoOrb como caso (faixa "CaseBand"): copia só essas, nos três idiomas.
const techOut = join(here, "..", "..", "sites", "tech", "public", "img", "picoorb");
mkdirSync(techOut, { recursive: true });
for (const m of manifest.filter((x) => TECH_SCENES.includes(x.scene))) copyFileSync(join(out, m.file), join(techOut, m.file));

const total = manifest.reduce((n, m) => n + m.bytes, 0);
writeFileSync(join(out, "manifest.json"), JSON.stringify({ widths: WIDTHS, ratio: "1320x2868", files: manifest.length, totalBytes: total }, null, 2) + "\n");
console.log(`${manifest.length} arquivos, ${(total / 1024).toFixed(0)} KB no total, maior: ${Math.max(...manifest.map((m) => m.bytes))} bytes`);
