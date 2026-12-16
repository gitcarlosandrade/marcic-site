# Propostas de símbolo (R-08, refeitas para a direção visual rev. 2) — escolha até 2026-12-24

Duas propostas por marca, desenhadas para as paletas novas (Tech sem laranja; Games em amarelo, ciano e rosa). Hoje o site usa a variante **A** das duas, só para você ver aplicada (**provisório; a escolha é sua**). Trocar é uma linha (`symbol` em `sites/<marca>/src/site.ts`) e `node tools/brand/build.mjs` regera o favicon e estes arquivos.
Os desenhos nascem de `packages/ui/src/brand/symbols.mjs`; as cores vêm dos tokens `--symbol-*` de cada tema. Nada aqui é definitivo.

![Comparativo: 96, 32 e 16 px e junto do nome](comparativo.png)

## Marcic Tech — editorial e acolhedora

| A — Arcos | B — Selo |
|---|---|
| ![Tech A](tech-a.svg) | ![Tech B](tech-b.svg) |
| Um "m" de dois arcos, como duas pessoas lado a lado, em tinta, com um ponto verde-petróleo. Combina com o título em serifa. | O mesmo "m", em papel, sobre um selo verde-petróleo. Mais forte em tamanho pequeno e como ícone de app. |

## Marcic Games — peça do estúdio (separada do PicoOrb)

| A — Bloco | B — Peças |
|---|---|
| ![Games A](games-a.svg) | ![Games B](games-b.svg) |
| Peça amarela com a sombra dura do botão do jogo e um "M" em zigue-zague, com uma bolinha ciano. Lê bem até em 16 px. | Círculo rosa, quadrado ciano e uma bolinha amarela, como peças soltas. Mais leve e brincalhona, porém perde a leitura em 16 px (favicon). |

Recomendação: **Tech B** (o selo se sustenta no favicon) ou **A** se preferir o traço editorial; **Games A**. Observação honesta: são propostas de um não-ilustrador, em SVG simples. Para um logotipo final, diga o que gostou ou não e eu refino.
