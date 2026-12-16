# Direção visual: Marcic Tech e Marcic Games

- Status: **Aprovada pelo usuário em 2026-12-16** (item separado do portão da arquitetura)
- Relacionados: [especificação](../requirements/sites-marcic.md) · [UX](ux-specification.md) · [brief de marca](brand-brief.md) · [design system](design-system.md) · [arquitetura](../architecture/sites-marcic.md)
- Limitações da pesquisa: 4 sites de referência inspecionados ao vivo em 2026-12-16 (registrados no brief, §3); Awwwards, Land-book e similares **não** foram consultados; a página da Supercell estava parcialmente coberta pelo aviso de cookies; a tipografia foi escolhida por metadados e licenças, **sem teste de renderização** (isso é feito no primeiro incremento). Os símbolos ainda não existem (ver §9 e §15).
- Escopo: identidade das duas marcas (símbolo + nome, cor, tipografia, forma, movimento) e o que o design system implementa. A marca do jogo PicoOrb (orbe neon) fica fora e não muda.

## 1. Posicionamento do produto
**Marcic Tech** é a empresa: desenvolve aplicativos, sites e plataformas e ajuda empresas a sair de sistemas antigos. Quem visita costuma **não ser técnico** e precisa sentir "estou em boas mãos". O site precisa ser claro, calmo e humano; a confiança vem de linguagem simples, contato fácil e honestidade (sem casos inventados, sem promessas de prazo).

**Marcic Games** é o estúdio de jogos da Marcic Tech. Quem visita é jogador (e, ao lado, revisor de loja). O site precisa ser vibrante e divertido, mas também uma casa confiável para a política de privacidade e o suporte do app. O estúdio tem identidade própria, **separada do orbe neon do PicoOrb**.

Diferenciação: a Marcic Tech não imita a estética "de estúdio de tecnologia" (fundo escuro, jargão, gradientes); fala como uma pessoa. A Marcic Games não imita a estética "gamer neon" nem a infantil.

## 2. Público-alvo
| Quem | Familiaridade técnica | Contexto e dispositivo |
|---|---|---|
| Contratante (Tech) | Baixa a média | Celular e notebook; chega por busca ou indicação; quer entender e escrever em poucos minutos |
| Jogador (Games) | Baixa | Celular, a partir de link das lojas ou das redes |
| Revisor de loja / AdMob | Média | Desktop; procura política, suporte e `app-ads.txt` |
| Usuário do app | Baixa | Abre política ou suporte de dentro do app, no celular |

## 3. Personalidade visual
| Marca | Atributo | É | Não é |
|---|---|---|---|
| Tech | Humana | Formas suaves, serifa com calor, espaço para respirar | Corporativa fria, azul de banco |
| Tech | Acolhedora | Fundo quente, cor aconchegante, frases curtas | Escura de "estúdio", cheia de efeitos |
| Tech | Segura | Hierarquia clara, contraste alto, poucas cores | Barulhenta, cheia de selos e números inventados |
| Tech | Com personalidade | Um detalhe laranja pontual, tipografia com caráter | Genérica, igual a qualquer site de agência |
| Games | Vibrante | Cores chapadas fortes, blocos grandes | Neon com brilho, degradê roxo-azul |
| Games | Divertida | Bordas grossas, sombra dura que "afunda" ao clicar, títulos pesados | Infantil, mascote forçado |
| Games | Confiável | Texto legal limpo, mesmo rigor de acessibilidade | Piadas na política de privacidade |

## 4. Referências de design
| Referência | O que foi analisado | Princípio extraído (nada copiado) |
|---|---|---|
| [thoughtbot.com](https://thoughtbot.com) | Título em linguagem clara, formas suaves, botão em cor saturada única | Linguagem simples no topo; formas suaves em volta de pessoas; uma cor de ação |
| [37signals.com](https://37signals.com) | Voz direta, texto no lugar de decoração, cor chapada | Texto como protagonista; voz com personalidade (sem a radicalidade) |
| [ustwogames.co.uk](https://ustwogames.co.uk) | Fundo claro, botões em pílula, títulos editoriais grandes, cores vivas pontuais | Fundo claro com cor viva pontual; tipografia de título grande |
| [supercell.com](https://supercell.com/en/) | Logotipo tipográfico pesado, personagens como protagonistas | Peso tipográfico alto e arredondado; personagens quando existirem |

## 5. Direção visual proposta
**Uma família de código, duas identidades.** Os dois sites usam os mesmos nomes de tokens, os mesmos componentes e as mesmas regras de acessibilidade, com valores visuais próprios. Fala-se do mesmo jeito: frases curtas, tom de conversa, sem jargão.

**Marcic Tech: "calor editorial".** Fundo off-white quente, texto quase preto, **verde-petróleo** como cor da marca e links, **laranja** só em botões de ação e pequenos detalhes. Títulos em serifa suave com personalidade, texto em sans-serif humanista. Formas arredondadas (cantos generosos), uma faixa escura verde-petróleo para dar ritmo e fechar a página, contato sempre visível. Poucas imagens: geometria própria da marca (derivada do símbolo) e, se o proprietário quiser, uma foto real em "Quem somos". Nada de banco de imagens.

**Marcic Games: "bloco divertido".** Fundo creme claro, tinta ultravioleta-escura quase preta, **rosa-framboesa** como cor principal, **amarelo** como cor de destaque (só preenchimento, nunca texto) e **azul** como apoio. Títulos pesados e levemente irreverentes, **bordas de tinta de 2 px e sombra dura deslocada** nos botões e painéis (sombra de 4 px que some ao pressionar), cantos arredondados, composição em blocos de cor chapada. O PicoOrb entra como **produto** (capturas e o orbe dentro do seu painel), não como a identidade do estúdio.

**Alternativas descartadas:** (1) Tech em verde-petróleo escuro dominante (opção C do brief): mais "de estúdio", contrário à ideia de acolhimento; (2) Games em modo escuro neon: fica igual ao PicoOrb e ao gamer genérico, o que o proprietário não quer.

## 6. Estratégia de cor
**Princípios:** fundo claro nos dois sites no lançamento; uma cor de marca, uma cor de ação/destaque, neutros quentes; **laranja e amarelo nunca em texto sobre fundo claro** (contraste 2,87:1 e 1,49:1); estados nunca apenas por cor.

**Tema claro/escuro:** **só claro no lançamento** (FR-016 é "Could"). O escuro dobraria a verificação de contraste e o `/visual-qa` em três semanas, e não é pedido pelo público. A estrutura de tokens permite acrescentar depois. Isto reverte o comportamento do site atual (que seguia o sistema); registrado como decisão a confirmar no portão.

Papéis (valores no [design system](design-system.md), com contraste calculado):
| Papel | Tech | Games |
|---|---|---|
| Fundo | `#FAF8F5` | `#FFF9EE` |
| Texto | `#1C1B1A` | `#1B1533` |
| Cor da marca / links | verde-petróleo `#0B6E75` | rosa-framboesa `#C8174F` |
| Ação principal | botão verde-petróleo com texto branco | botão rosa com texto branco |
| Destaque | laranja `#F26B1D` (botão de contato e detalhes) | amarelo `#FFC72C` (preenchimento com texto escuro) |
| Faixa escura | `#0F2A2C` com texto `#F4F1EA` | `#1B1533` com texto `#FFF9EE` |
| Apoio | menta `#7FE0D0` só sobre a faixa escura | azul `#2442D6` e menta `#7BE0C3` em blocos |
| Foco | anel de 3 px na cor do texto com 2 px de afastamento | idem |
| Sucesso / aviso / erro / informação | `#1E7B3A` / `#8A5A00` / `#B3261E` / verde-petróleo | mesmos três, informação em azul |

## 7. Estratégia tipográfica
Todas as famílias são livres (OFL-1.1), variáveis, **servidas pelo próprio site** (NFR-007), subconjunto latino (cobre pt, en, es).
| Uso | Tech | Games |
|---|---|---|
| Títulos | **Fraunces** (variável, serifa suave com calor) pesos 600–700 | **Bricolage Grotesque** (variável, sans pesada e expressiva) pesos 700–800 |
| Texto e interface | **DM Sans** (variável) 400–600 | **Figtree** (variável) 400–700 |
Escala fluida com razão 1,2 em `clamp()`: corpo 1rem (≥ 16 px; 18 px em telas ≥ 900 px), título de seção 1,5 a 2,25rem, título principal 2,25 a 3,75rem. Altura de linha 1,6 no texto e 1,15 a 1,25 nos títulos. Medida do texto ≤ 66 caracteres. Sem espaçamento de letras negativo no texto corrido.
Carregamento: `font-display: swap`, pré-carga só do peso usado na primeira tela, fonte de reserva do sistema com métricas ajustadas para evitar deslocamento (CLS ≤ 0,1). Peso estimado do conjunto por site: menos de 120 KB (**a medir**; orçamento total da página 600 KB).
Candidatas fora de uso: Inter e Geist (comuns demais para a Tech), Sora e Plus Jakarta (parecidas com "interface de aplicativo").

## 8. Princípios de layout
- Grade de 12 colunas a partir de 900 px, uma coluna no celular; largura de texto 42rem; largura de conteúdo Tech 68rem, Games 72rem.
- Ritmo: seções largas separadas por espaço (6 a 8 níveis de espaçamento), com **uma faixa escura** por página para marcar o contato (Tech) ou o jogo (Games).
- Composição **editorial** na Tech (título grande à esquerda, texto à direita no desktop; serviços em lista numerada com linhas finas, **não** em cartões iguais); **blocos em mosaico** na Games (um painel grande para o PicoOrb, painéis menores para estúdio e contato). Variar o padrão por tipo de conteúdo; nada de três colunas repetidas.
- Assimetria controlada: no máximo um elemento deslocado por seção.

## 9. Filosofia dos componentes
- **Forma:** Tech com cantos de 8/16/28 px e botões em pílula; Games com 10/18/28 px, bordas de 2 px e sombra dura.
- **Profundidade:** Tech quase plana, com uma sombra suave só em elementos que "levantam" (menu fixo); Games usa a sombra dura como sinal de "botão".
- **Ícones:** poucos, em linha, 2 px, mesma espessura das bordas; sempre com texto ao lado.
- **Símbolos (obrigatórios no lançamento, FR-070):** a criar por mim e aprovar por você. Territórios de partida:
  - *Tech* (forma humana e acolhedora, sem "M" e sem blocos): (T1) **abraço**, dois arcos que se encontram quase em círculo com um ponto no centro (uma pessoa acolhida); (T2) **porta aberta**, arco arredondado com um ponto; (T3) **mãos**, duas formas de folha sobrepostas. Cor do símbolo: verde-petróleo, ponto em laranja.
  - *Games* (estúdio próprio, não é o orbe): (G1) **faísca**, estrela de quatro pontas com cantos arredondados; (G2) **peça**, quadrado arredondado com dois pontos que lembram um rosto simples; (G3) **salto**, arco de quicar com um ponto de impacto. Cor: rosa-framboesa e amarelo sobre tinta.
  - Entrega: **duas propostas por marca em SVG até 2026-12-22**, escolha até 2026-12-24; versões para fundo claro e escuro, favicon (SVG, 32 px e 180 px) e imagem de compartilhamento 1200×630. Nome em Fraunces (Tech) e Bricolage Grotesque (Games).
- **Imagem:** sem banco de imagens. Tech: geometria própria e foto real opcional. Games: capturas reais do jogo em molduras simples (sem moldura de telefone), arte do próprio jogo com autorização do proprietário.

## 10. Filosofia de interação
- Todo botão e link tem estado de foco, passagem do mouse, pressionado e desativado definidos (ver design system).
- Links no texto sempre sublinhados; botões para ações (contato, lojas). Selo "Em breve" é **texto**, não botão.
- O e-mail de contato aparece escrito e como link, sem formulário.
- Erros e avisos (404, âncora inexistente, tradução ausente): tom de conversa, uma frase e um caminho de volta.
- Games: ao pressionar, o botão "afunda" (a sombra some e o botão desce 4 px) em 80 ms; Tech: mudança de cor e leve elevação em 120 ms.

## 11. Estratégia de movimento
Propósito: mostrar estado (passagem, foco, pressionado) e continuidade (âncoras). **Sem** animação de rolagem, sem carrossel automático, sem paralaxe. Durações 80/120/200 ms, curvas padrão suaves (`cubic-bezier(.2,0,0,1)`). Com `prefers-reduced-motion: reduce`: todas as transições e deslocamentos desligados e rolagem instantânea.

## 12. Estratégia responsiva
Mobile-first. Pontos de quebra: 360 (mínimo), 600, 900 e 1200 px. Navegação com 3–4 itens que **quebra em duas linhas** no celular (sem menu hambúrguer, sem JavaScript); seletor de idioma sempre visível e, nas páginas legais, fixo no topo. Painéis de capturas viram grade de 2 colunas (sem carrossel). Alvos de toque ≥ 44×44 px. Prioridade de conteúdo no celular: o que fazemos, contato, serviços (Tech); jogo e lojas, estúdio (Games).

## 13. Considerações de acessibilidade
- Contraste calculado (ver registro no design system): texto ≥ 4,5:1, elementos de interface ≥ 3:1; laranja e amarelo nunca como cor de texto sobre claro.
- Foco: anel de 3 px (≥ 3:1) com 2 px de afastamento, nos dois sites; link "pular para o conteúdo" visível ao receber foco.
- Sombra dura e bordas grossas da Games nunca são o único sinal de estado; texto e `aria-current` acompanham.
- Riscos desta direção: (1) peso e rendering das fontes variáveis em celulares simples; (2) rosa sobre creme é 5,43:1 (passa, mas sem folga para variações); (3) o uso de serifa com personalidade pode ficar pesado em telas pequenas, a validar na renderização; (4) o seletor fixo nas páginas legais ocupa altura em telas curtas.

## 14. Desvios justificados da lista de estética genérica
| Efeito | Onde | Por quê |
|---|---|---|
| Sombra deslocada dura (estilo "neo-brutalista") | Games: botões e painéis | Dá o sinal tátil de "apertar" ligado ao universo de jogos e mantém o contraste alto; não há degradês nem brilhos |
| Cantos muito arredondados | Os dois | Ligados ao símbolo "humano e acolhedor" (Tech) e ao tom divertido (Games) |
Não são usados: degradê roxo-azul, vidro fosco, blobs decorativos, cartões idênticos em três colunas, banco de imagens.

## 15. Premissas e questões em aberto
1. **Tema escuro** fica fora do lançamento (decisão a confirmar; ver pergunta 5 da especificação).
2. **Símbolos** serão desenhados por mim e dependem da sua aprovação: calendário em §9. Se atrasar, o plano não tem alternativa "só com o nome" (FR-071); o atraso empurra as páginas visuais.
3. **Fontes:** as quatro famílias são propostas por licença e estilo, sem teste de renderização; a validação acontece no primeiro incremento (esqueleto) e o `/visual-qa` confirma.
4. **Foto em "Quem somos":** quer incluir uma foto real? (pergunta 6 da especificação)
5. **Cores finais:** a combinação teal + laranja é a do brief aprovado; a proporção exata é revista no `/visual-qa` com páginas reais.
6. **Origem do nome:** continua **não publicada** (informação pessoal, fora deste repositório).
