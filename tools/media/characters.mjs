// Gera os derivados WebP dos personagens do PicoOrb (Pico e os 7 chefes) para a web (ADR-0004, R-02).
// Lê os originais do projeto do jogo (SOMENTE LEITURA; nunca entram neste repositório) e grava em
// sites/games/public/img/characters/. Uso: node characters.mjs <pasta assets/images do jogo>
// Requer o ffmpeg com libwebp instalado na máquina.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = process.argv[2];
if (!source || !existsSync(source)) {
  console.error("Uso: node characters.mjs <pasta assets/images do jogo (com pico/ e bosses/)>");
  process.exit(2);
}
const out = join(here, "..", "..", "sites", "games", "public", "img", "characters");
mkdirSync(out, { recursive: true });

const config = JSON.parse(readFileSync(join(here, "characters.json"), "utf8"));
const WIDTHS = [256, 512];
const MAX_BYTES = 60 * 1024; // meta do R-02; o teto do repositório continua 200 KB (NFR-005)

// Largura e altura declaradas no HTML evitam salto de layout (NFR-004): lidas do arquivo gerado.
const heightOf = (file) => Number(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=height", "-of", "csv=p=0", file]).toString().trim());
const files = [];
for (const c of config.characters) {
  const input = join(source, c.source);
  if (!existsSync(input)) throw new Error(`Falta o original: ${input}`);
  for (const width of WIDTHS) {
    const file = `${c.id}-${width}.webp`;
    const target = join(out, file);
    let quality = 84;
    for (;;) {
      execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", input, "-vf", `scale=${width}:-2`, "-c:v", "libwebp", "-quality", String(quality), "-compression_level", "6", target]);
      const bytes = statSync(target).size;
      if (bytes <= MAX_BYTES) { files.push({ id: c.id, file, width, height: heightOf(target), bytes }); break; }
      if (quality <= 50) throw new Error(`${file} passou de ${MAX_BYTES / 1024} KB mesmo com qualidade ${quality} (${bytes} bytes)`);
      quality -= 6;
    }
  }
}
const manifest = {
  widths: WIDTHS,
  hero: config.hero,
  files,
  characters: config.characters.map(({ id, kind, name, alt }) => ({ id, kind, name, alt })),
  note: config.note,
};
writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
const total = files.reduce((n, f) => n + f.bytes, 0);
const heroBytes = files.filter((f) => config.hero.includes(f.file)).reduce((n, f) => n + f.bytes, 0);
console.log(`${files.length} arquivos, ${(total / 1024).toFixed(0)} KB no total, maior ${Math.max(...files.map((f) => f.bytes))} bytes, topo da Games ${(heroBytes / 1024).toFixed(0)} KB`);
