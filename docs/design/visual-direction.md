# Direção visual: Marcic Tech e Marcic Games (revisão 2)

- Status: **revisão 2 aprovada pelo usuário em 2026-12-16** ("Aprovo"). A direção foi escolhida pelo usuário depois de navegar nos protótipos (Tech A e Games A). A revisão 1 (aprovada em 2026-12-16, "calor editorial" e "bloco divertido") foi rejeitada pelo usuário depois de ver o site publicado em avaliação: "não passa confiabilidade nem presença online". Ela continua no histórico do git.
- Relacionados: [especificação](../requirements/sites-marcic.md) · [UX](ux-specification.md) · [brief de marca](brand-brief.md) · [design system](design-system.md) · [arquitetura](../architecture/sites-marcic.md)
- Protótipos navegáveis (artefato privado do usuário no claude.ai, "Marcic conceitos de site"): quatro páginas estáticas com texto e arte reais. Não fazem parte do repositório e não foram publicadas nos sites.
- Escopo: identidade das duas marcas (símbolo, nome, cor, tipografia, forma, movimento) e o que o design system implementa. A marca do jogo PicoOrb não muda.

## 1. O que mudou em relação à revisão 1, e por quê
| Tema | Revisão 1 | Revisão 2 | Motivo |
|---|---|---|---|
| Tech: estilo | Calor editorial com laranja pontual, serifa Fraunces, listas numeradas | **Editorial leve**: papel claro, tinta quase preta, verde-petróleo só na marca, serifa Instrument Serif, uma faixa escura para a prova | O usuário escolheu o conceito A e gostou da leveza |
| Tech: prova | Nenhuma | **O PicoOrb como caso real** (aplicativo, contas, ranking, três idiomas), com telas do jogo | Sem prova, qualquer layout parece vazio |
| Tech: o que foi rejeitado | n/a | Faixa rolante com os serviços ("carrossel") e escala tipográfica enorme dos blocos de cor (conceito B) | O usuário achou "brega" e "pesado, não cabe na tela" |
| Games: tema | Claro (creme), sem neon | **Escuro, de palco** (roxo profundo, brilho no centro) | O usuário escolheu o conceito A "definitivamente" |
| Games: relação com o PicoOrb | Identidade do estúdio separada do jogo | **A arte do PicoOrb (Pico e os 7 chefes) é o protagonista da página** | Todos os estúdios de jogos inspecionados lideram com os personagens. O estúdio mantém logo e voz próprios (ver riscos, §13) |
| Movimento | Nenhum além de estados | **Movimento com propósito** (§11), com pausa e respeito a `prefers-reduced-motion` | O usuário pediu animação e gostou da abertura em leque das telas ao rolar |
| Tema escuro | Fora do lançamento | **Games é escuro por desenho** (um único tema); a Tech continua só clara | Decorre da escolha do Games A |

## 2. Posicionamento do produto
**Marcic Tech** é a empresa: aplicativos, sites e sistemas online, e a troca de sistemas antigos por modernos sem parar a operação. Quem visita costuma não ser técnico e precisa sentir "estou em boas mãos". Confiança vem de linguagem simples, um caso real que dá para ver, contato fácil e honestidade (sem clientes, números ou prazos inventados).

**Marcic Games** é o estúdio de jogos da Marcic Tech. Quem visita é jogador (e, ao lado, revisor de loja e usuário que abre política ou suporte de dentro do app). O site precisa ter presença de estúdio de verdade e ser uma casa confiável para a política de privacidade e o suporte.

## 3. Público-alvo
| Quem | Familiaridade técnica | Contexto e dispositivo |
|---|---|---|
| Contratante (Tech) | Baixa a média | Celular e notebook; chega por busca ou indicação; quer entender e escrever em poucos minutos |
| Jogador (Games) | Baixa | Celular, a partir de link das lojas ou das redes |
| Revisor de loja / AdMob | Média | Desktop; procura política, suporte e `app-ads.txt` |
| Usuário do app | Baixa | Abre política ou suporte de dentro do app, no celular |

## 4. Personalidade visual
| Marca | É | Não é |
|---|---|---|
| Tech | Leve, editorial, calma; frases curtas em serifa grande; muito espaço; prova concreta | Pesada, ruidosa, de blocos gritantes, cheia de efeitos, escura "de estúdio" |
| Games | Palco de jogo: personagens grandes, brilho no centro, cores vivas sobre fundo profundo, algo para tocar | Genérica de "gamer neon" sem personagem; infantil; carregada de texto |

## 5. Referências (inspecionadas ao vivo em 2026-12-16)
| Referência | O que foi analisado | Princípio extraído (nada copiado) |
|---|---|---|
| [thoughtbot.com](https://thoughtbot.com) | Título em linguagem clara, pessoa real na primeira tela | Rosto e voz humanos passam confiança; botão de ação único |
| [metalab.com](https://www.metalab.com) | Serifa grande e fina, muito espaço | Tipografia editorial como autoridade, sem decoração |
| [ustwo.com](https://ustwo.com) | Tipografia condensada enorme, formas de cor | Presença forte (usada **só como contraponto**: o conceito B foi rejeitado por ser pesado) |
| [37signals.com](https://37signals.com) | Texto como protagonista, voz direta | Palavras no lugar de decoração |
| [supercell.com](https://supercell.com/en/), [innersloth.com](https://www.innersloth.com), [devolverdigital.com](https://www.devolverdigital.com) | Personagens e arte do jogo ocupam a página | Quem faz jogos mostra os personagens primeiro |
| [linear.app](https://linear.app) | Só o estado de carregamento foi visto | **Não** usada como referência |
Limitações: capturas parciais (a página da Devolver e a da Linear não terminaram de carregar durante a captura; a Supercell tinha aviso de cookies). Awwwards, Land-book e similares não foram consultados. Os sites de referência foram abertos por mim e analisados em captura de tela; não foram feitos testes de desempenho neles.

## 6. Direção: Marcic Tech, "editorial leve"
- **Estrutura da home:** cabeçalho simples; título grande em serifa ("Você cuida do negócio. A gente cuida do software." é o texto de **proposta**, ainda não aprovado); subtítulo curto; botão de contato; lista de quatro serviços com linhas finas (sem cartões, sem numeração decorativa além do número real do serviço); faixa escura com o **PicoOrb como caso** (telas reais do jogo, texto sobre o que foi construído); "Quem somos" com a frase sobre a empresa, **foto do fundador (a enviar; espaço reservado)**; contato com o e-mail em corpo grande; rodapé com idiomas.
- **Cor:** papel `#F3EFE6`, tinta `#15140F`, verde-petróleo `#0B5F63` só para marca e ênfase, faixa escura em tinta com menta `#7FD8CF` para destaques. **Laranja deixa de existir** na Tech. Botão principal em tinta.
- **Tipografia:** Instrument Serif (peso único 400, normal e itálico; nunca negrito simulado) nos títulos; DM Sans no texto. Teto do título principal como no protótipo; a proporção na tela é confirmada no `/visual-qa`, porque "tudo muito grande" foi o motivo da rejeição do conceito B.
- **Forma:** cantos de 14 px nos painéis e imagens, pílulas nos botões, bordas finas, sem sombra pesada.
- **Imagem:** telas reais do PicoOrb (já em derivados leves) e, quando enviada, a foto real do fundador. Nada de banco de imagens.

## 7. Direção: Marcic Games, "cenário do jogo"
- **Estrutura da home:** cabeçalho; selo "Estúdio da Marcic Tech"; título grande ("Jogos rápidos. Fáceis de começar, difíceis de largar." é **proposta**); **Pico e o Golden Dragon trocando um orbe** no topo; botões "Conhecer o PicoOrb" e "Falar com o estúdio"; faixa "Sete chefes. Um Pico." com os sete chefes; bloco do jogo com descrição, três destaques, selos de loja "em breve" (texto, não botão) e três telas; rodapé com e-mail, política e suporte.
- **Cor:** fundo `#120A33` com brilho `#2A1470` no centro do palco, texto branco, lilás `#CFC4FF` para texto secundário, amarelo `#FFC72C` para o botão principal (texto escuro em cima), ciano `#38D5FF` para o orbe e detalhes, rosa `#FF4F9A` como acento da marca. Tema único escuro.
- **Tipografia:** Bricolage Grotesque 800 nos títulos, Figtree no texto.
- **Forma:** pílulas nos botões, botão amarelo com sombra inferior sólida que "afunda" ao pressionar, telas com cantos de 22 px e borda lilás; sem vidro fosco, sem degradê roxo-azul decorativo além do palco (justificado em §14).
- **Imagem:** a arte dos personagens vem do projeto do jogo, em derivados WebP de até 200 KB cada (ADR-0004); os originais continuam fora do repositório.

## 8. Estratégia de cor (resumo; valores e contrastes no [design system](design-system.md))
| Papel | Tech | Games |
|---|---|---|
| Fundo | `#F3EFE6` | `#120A33` (palco com brilho `#2A1470`) |
| Texto | `#15140F` | `#FFFFFF` |
| Texto secundário | `#615D52` | `#CFC4FF` |
| Marca / ênfase | `#0B5F63` | `#FF4F9A` |
| Ação principal | tinta `#15140F`, texto `#F3EFE6` | amarelo `#FFC72C`, texto `#1A1033` |
| Faixa / superfície | `#15140F` com texto `#F3EFE6` e menta `#7FD8CF` | `#1B0F4F` |
| Foco | anel de 3 px em tinta, 2 px de afastamento | anel de 3 px em amarelo, 2 px de afastamento |
Estados nunca só por cor. Todos os pares usados passam em AA (calculado em 2026-12-16; registro no design system).

## 9. Símbolos (obrigatórios no lançamento, FR-070)
As propostas da revisão 1 foram desenhadas para as paletas antigas e **precisam ser refeitas** para esta direção. Os protótipos usam só o nome (Tech: "Marcic Tech" em serifa com ponto verde-petróleo; Games: "Marcic Games" com "Games" em amarelo). Entrega prevista: duas propostas por marca, escolha até 2026-12-24 (prazo do plano; continua valendo). **Decidido em 2026-12-16:** variante A nas duas marcas (Tech: M da Instrument Serif com ponto verde-petróleo; Games: M adesivo amarelo com sombra rosa). Ver `docs/design/symbols/`.

## 10. Filosofia de interação
- Todo botão e link tem foco, hover, pressionado e desativado definidos (design system).
- Links no texto sempre sublinhados; "Em breve" é texto.
- E-mail escrito e como link, sem formulário.
- Games: o orbe do topo é um botão (teclado e toque) que acelera a troca e conta devoluções; é brincadeira, não grava nada e não coleta dado.

## 11. Estratégia de movimento
**Princípio:** movimento mostra estado, continuidade ou personalidade, e nunca é necessário para entender o conteúdo. Tudo é melhoria progressiva: sem JavaScript, ou com `prefers-reduced-motion: reduce`, a página aparece completa e parada.

| Marca | Movimento permitido |
|---|---|
| Tech | Palavras do título que sobem uma vez ao carregar; barra fina de progresso de rolagem; linhas de serviço que se preenchem ao passar o mouse ou focar; **telas do PicoOrb que se abrem em leque conforme a rolagem** (o que o usuário elogiou); sublinhado do e-mail que se desenha no hover |
| Games | Orbe trocado entre Pico e chefe (laço) com o chefe reagindo; leve flutuar dos personagens; personagens que seguem o ponteiro; pulso dos raios do palco; entrada em sequência dos sete chefes; balanço do chefe no hover; telas que sobem com a rolagem |

**Proibido:** faixa rolante ou carrossel automático (rejeitado pelo usuário), paralaxe em texto, sequestro de rolagem, animação que desloque o layout, qualquer coisa que pisque.
**Regras técnicas:** só `transform`, `opacity`, `translate`, `scale`; um único laço de animação, ativo só enquanto o topo está visível e a aba aberta; durações e curvas por token; divisão do título em palavras feita **no build**, não no navegador (evita deslocamento de layout); o conteúdo nunca fica invisível esperando um observador.
**WCAG 2.2.2 (pausar, parar, ocultar):** o movimento automático dos Games dura mais de 5 s, então haverá um **botão "Pausar animações"** visível e operável por teclado, além de respeitar `prefers-reduced-motion`.

## 12. Estratégia responsiva
Mobile-first, pontos de quebra 360, 600, 900 e 1200 px, sem rolagem horizontal. No celular o título cai de escala, os serviços da Tech viram lista de uma coluna, o leque das telas vira três telas lado a lado, a fileira de chefes da Games vira grade de 4 colunas e o duelo do topo encolhe (os protótipos foram vistos a 390 px). Alvos de toque ≥ 44×44 px. Navegação com poucos itens, sem menu hambúrguer; seletor de idioma sempre visível.

## 13. Acessibilidade e riscos
- Contraste calculado para todos os pares usados (design system §4).
- Foco visível nos dois sites, link "pular para o conteúdo".
- Movimento: pausa e `prefers-reduced-motion` (§11). O orbe tem nome acessível e funciona por teclado; o contador é decorativo.
- **Riscos:** (1) a arte do PicoOrb vira a cara do estúdio; quando houver um segundo jogo, o topo precisa mostrar "o jogo em destaque" sem refazer o site; (2) fundo escuro e peso das imagens no celular simples (orçamento de 600 KB por página, a medir); (3) Instrument Serif tem um só peso, então ênfase só por itálico e cor; (4) fontes e animações ainda não foram medidas em aparelho real; (5) os textos são **propostas** e dependem da sua revisão (prazo 12-30 para a Tech).

## 14. Desvios justificados da lista de estética genérica
| Efeito | Onde | Por quê |
|---|---|---|
| Fundo escuro com brilho roxo no centro | Games | É o "palco" do jogo, o mesmo universo da arte do PicoOrb; os personagens, e não o degradê, são o foco |
| Sombra inferior sólida no botão amarelo | Games | Sinal tátil de "apertar" ligado a jogos |
| Serifa editorial grande | Tech | É o sinal de autoridade da categoria (Metalab, thoughtbot), não uma tendência passageira |
Não são usados: vidro fosco, blobs decorativos, cartões idênticos em três colunas, banco de imagens, faixa rolante.

## 15. Premissas e questões em aberto
1. **Aprovação** desta revisão e do design system (item separado), antes de qualquer implementação.
2. **Foto e nome do fundador** na Tech: pendente da sua resposta.
3. **PicoOrb como caso da Marcic Tech:** pendente da sua confirmação.
4. **Razão social e CNPJ** para o rodapé: pendente.
5. **Textos:** títulos e frases dos protótipos são propostas, nenhum está aprovado.
6. **Símbolos:** refazer para esta direção (§9).
7. **Texto legal** continua dizendo "Marcic Games" como controlador; mudar exige sua revisão e altera o hash.
8. **Origem do nome Marcic** continua não publicada (informação pessoal).
