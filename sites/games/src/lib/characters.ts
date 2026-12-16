// Personagens do PicoOrb para as páginas da Games. A fonte única de nomes, textos alternativos e tamanhos é o
// manifest gerado por tools/media/characters.mjs; aqui só se escolhe o arquivo certo.
import manifest from "../../public/img/characters/manifest.json";
import type { Lang } from "@marcic/ui/i18n/lang.ts";

type Size = 256 | 512;
export interface CharacterImage { id: string; name: string; alt: string; src: string; width: number; height: number }

function entry(id: string) {
  const c = manifest.characters.find((x) => x.id === id);
  if (!c) throw new Error(`Personagem desconhecido no manifest: ${id}`);
  return c;
}

export function character(id: string, lang: Lang, size: Size = 512): CharacterImage {
  const c = entry(id);
  const f = manifest.files.find((x) => x.id === id && x.width === size);
  if (!f) throw new Error(`Falta o arquivo de ${id} em ${size} px no manifest.`);
  return { id, name: c.name, alt: c.alt[lang], src: `/img/characters/${f.file}`, width: f.width, height: f.height };
}

/** Os sete chefes, na ordem da temporada (a mesma do jogo). */
export function bosses(size: Size = 256) {
  return manifest.characters.filter((c) => c.kind === "boss").map((c) => {
    const f = manifest.files.find((x) => x.id === c.id && x.width === size);
    if (!f) throw new Error(`Falta o arquivo de ${c.id} em ${size} px no manifest.`);
    return { id: c.id, name: c.name, src: `/img/characters/${f.file}`, width: f.width, height: f.height };
  });
}
