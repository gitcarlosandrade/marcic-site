# Brand brief — Marcic Tech e Marcic Games (entrevista de design)

Data: 2026-12-16 · Status: **Aprovado pelo usuário em 2026-12-16** · Não é a `visual-direction.md` (essa fase exige a `/specify` aprovada). Este documento registra a entrevista, as referências e as escolhas pendentes, a pedido do usuário, para adiantar o trabalho dado o prazo de 2027-01-08.

## 1. Respostas do usuário (rodadas 1 e 2)
| Tema | Resposta |
|---|---|
| Personalidade da Marcic Tech | **Humana e acolhedora** |
| Sensação do visitante não técnico | **"Estou em boas mãos"** |
| Ousadia visual (Tech) | **Contemporânea limpa com toque de personalidade** |
| Cor (Tech) | Em dúvida entre **neutros com um acento vibrante** e **verde-petróleo** |
| Personalidade da Marcic Games | **Vibrante e divertida** (não escolheu "neon arcade" nem "mascote") |
| O que as marcas compartilham | **Mesmo tom de voz** (não marcou tipografia, formas nem cor-ponte) |
| Logo da Marcic Tech | **Símbolo + nome** |
| Referências | **Evitar visual gamer/infantil na Tech**; pediu que eu pesquise referências e as apresente |
| **Rodada 3: base comum** | **Confirmado:** código comum (nomes de tokens, componentes, regras de acessibilidade), visual independente (tipografia, cor e formas próprias em cada site), mesma voz humana |
| **Rodada 3: Games x PicoOrb** | **Separadas:** o estúdio tem identidade própria; o PicoOrb mantém o orbe neon como identidade do jogo |
| **Rodada 3: cor da Marcic Tech** | **Combinar A e B:** verde-petróleo como base e laranja pontual como destaque (ver §4) |
| **Origem do nome** | O proprietário explicou a origem do nome "Marcic". É informação pessoal e **não está neste repositório público** (decisão D1, 2026-12-16). O uso público dessa história nos sites (por exemplo, "Sobre") é decisão do proprietário; por padrão, não a publicamos |
| **Marcic Games: logo** | **Símbolo + nome** (como a Marcic Tech) |
| **Rodada 3: símbolo da Marcic Tech** | **Forma humana e acolhedora** (curvas suaves; sem "M" nem ponte/blocos literais) |

## 2. Pontos a reconciliar (resolvidos na rodada 3, 2026-12-16)
1. **Base comum.** A descoberta aprovada diz "família com base comum" (tokens e componentes compartilhados). A entrevista só aponta o tom de voz em comum. Leitura proposta, a confirmar: **código compartilhado** (nomes de tokens, componentes, regras de acessibilidade) com **valores visuais independentes** (tipografia, cor e formas diferentes) e **mesma voz**. Se confirmado, a descoberta é revisada e a mudança registrada em `sdd-status.md`.
2. **Orbe.** O orbe neon é do PicoOrb, e virão outros jogos. Recomendação: a identidade da Marcic Games é **própria do estúdio**, e o PicoOrb mantém o orbe como identidade do jogo.
3. **Logo.** "Símbolo + nome" para a Marcic Tech (escolha do usuário). Falta saber o que o símbolo deve evocar e se a Marcic Games também terá símbolo.

## 3. Referências inspecionadas (sites reais, abertos no navegador em 2026-12-16)
Pesquisa curta: 4 sites escolhidos a dedo e inspecionados ao vivo. Os resultados das buscas gerais foram fracos (listas de agências com prêmios autodeclarados); Awwwards, Land-book e similares **não** foram consultados. A página da Supercell estava parcialmente coberta pelo aviso de cookies.

| Site | Para quem serve de referência | O que aprender (princípio) | O que não copiar |
|---|---|---|---|
| [thoughtbot.com](https://thoughtbot.com) | Marcic Tech | Rostos reais em molduras de formas suaves, título em linguagem clara ("quando o risco é alto, experiência importa"), um único botão em cor saturada | O fundo escuro e o tom "de estúdio"; a Marcic Tech é acolhedora e clara |
| [37signals.com](https://37signals.com) | Marcic Tech (voz) | Voz direta, com personalidade, texto no lugar de decoração, cor chapada ocupando a tela | A radicalidade (sem imagem nem navegação convencional) é ousada demais para "contemporânea limpa" |
| [ustwogames.co.uk](https://ustwogames.co.uk) | Marcic Games | Fundo claro, botões em pílula flutuando sobre fotos, títulos editoriais enormes, cores vivas pontuais, gente de verdade | A tipografia serifada condensada; o carrossel de notícias |
| [supercell.com](https://supercell.com/en/) | Marcic Games | Logotipo tipográfico pesado, personagens como protagonistas, muita cor e fundo claro | Escala e quantidade de ilustrações próprias que a Marcic Games ainda não tem |

Princípios extraídos: (Tech) pessoas e formas suaves, uma cor forte e uma fonte com personalidade; (Games) fundo claro com cor vibrante, tipografia pesada e arredondada, personagens quando existirem.

## 4. Caminhos de cor propostos para a Marcic Tech (contraste calculado, WCAG)
| Opção | Base | Acento | Pares medidos |
|---|---|---|---|
| **A. Neutro quente + verde-petróleo** | `#FAF8F5` / texto `#1C1B1A` | `#0B6E75` | texto 16,2:1 · teal sobre fundo 5,7:1 · botão branco sobre teal 6,0:1 · faixa escura `#0F2A2C` 13,2:1 |
| **B. Neutro quente + laranja** | `#FAF8F5` / texto `#1C1B1A` | `#F26B1D` | botão com texto escuro 5,7:1; laranja sobre o fundo só 2,9:1, então fica restrito a botões e detalhes, nunca em texto |
| **C. Verde-petróleo dominante** | `#0B3B3F` / texto `#F4F1EA` | menta `#7FE0D0` | texto 10,9:1 · menta 7,9:1 · botão menta 7,9:1 |

Observação: A e B não são excludentes entre si (teal pode ser o único acento sobre neutros). Nada disso é decisão final.

## 5. Pendente
- Como os dois símbolos se relacionam (a Tech humana e acolhedora; a Games vibrante e divertida, com identidade própria), a definir na direção visual.
- Ajuste fino da combinação teal + laranja: proporção entre os dois, e como o laranja se comporta em texto (só em botões e detalhes, por contraste).
- Aprovação deste brief. A direção visual completa (`visual-direction.md`) será escrita quando a `/specify` estiver aprovada; a combinação teal + laranja e o símbolo humano entram nela como diretrizes.
