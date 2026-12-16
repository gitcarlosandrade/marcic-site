# Especificação: Sites da Marcic Tech e da Marcic Games

- Status: **Aprovada pelo usuário em 2026-12-16 (rev. 3); revisão 5.1 **aprovada com alterações pelo proprietário em 2026-12-16** (analytics no modo avançado do Consent Mode: muda NFR-007, NFR-008, FR-027, AC-017 e AC-027; ver [seo-analytics-acquisition.md](seo-analytics-acquisition.md) §2). **As novas redações só valem a partir do lançamento da medição; até lá vale o texto original de cada requisito**; revisão 4 por instrução do proprietário em 2026-12-16 (sem sugestão automática de idioma).** Revisão 2 incorporou as decisões do proprietário: todos os idiomas, símbolos obrigatórios no lançamento, nada do jogo em `marcic.tech`. **Revisão 3** (aprovada em 2026-12-16 junto com o plano rev. 3) mudou só: FR-074 e AC-046 (cena do PicoOrb no topo da Games), NFR-003 e AC-060 (pausa de movimento automático), NFR-005 e AC-048 (arte fora da primeira tela e personagens do topo ≤ 150 KB). Nenhum outro requisito mudou. **Revisão 4** (instrução do proprietário: "pode remover o aviso de cookies", entendido como a faixa de sugestão de idioma, que parecia um aviso de cookies) retirou a sugestão automática: FR-005, AC-006 e AC-007 mudaram (§ abaixo); NFR-006 perdeu o exemplo. Nada mais mudou.
- Fase: 2 (Specification) · Escopo: site da **Marcic Tech** (`marcic.tech`), site da **Marcic Games** (`games.marcic.tech`) e preservação das URLs legadas do PicoOrb
- Relacionados: [descoberta](../product/discovery.md) · [brief de marca](../design/brand-brief.md) · [auditoria](../audit/2026-12-16-audit.md) · [visual-qa](../design/visual-qa.md) · [design system extraído](../design/design-system-extract-2026-12-16.md) · [UX](../design/ux-specification.md) · [status SDD](../sdd-status.md)
- Este documento descreve **o quê e por quê**. Tecnologias, hospedagem de imagens, estrutura de repositórios e mecanismo de idioma pertencem ao `/architect`.

## 1. Escopo

**Dentro (lançamento, antes de 2027-01-08)**
- **Marcic Tech:** empresa de desenvolvimento de aplicativos, sites e plataformas e de consultoria de migração de sistemas legados, escrita para quem não é de tecnologia. Página inicial com serviços, produtos, "quem somos" curto e contato.
- **Marcic Games:** site do estúdio com a página do PicoOrb, selos das lojas, estrutura para novos jogos e contato.
- **Idiomas:** pt-BR (principal), inglês e espanhol, com seletor sempre visível; não há sugestão automática nem aviso flutuante (rev. 4).
- **Identidade visual** das duas marcas (símbolo + nome), conforme o [brief](../design/brand-brief.md).
- **Migração do conteúdo do PicoOrb** (página do jogo, política de privacidade e suporte) para `games.marcic.tech`, e **compatibilidade das URLs antigas** de `marcic.tech`, que o app já distribuído continua abrindo. Correção do controlador de dados na política.
- **Nada do jogo fica em `marcic.tech`**, exceto essas URLs de compatibilidade (decisão do proprietário, 2026-12-16).

**Fora (agora)**
- Casos de clientes e provas sociais (conteúdo ainda não existe).
- Formulário de contato, analytics, cookies, blog/novidades, press kit, área de login, loja.
- Redes sociais linkadas e CNPJ (esperam informação e preparação do proprietário; o espaço no rodapé é previsto, mas só aparece quando configurado).

**Depois (candidatos):** casos e depoimentos; novidades e press kit; domínio próprio para a Marcic Games; formulário de contato; retirada das URLs de compatibilidade quando as versões antigas do app saírem de uso.

## 2. Premissas e dependências
1. A descoberta está aprovada ([sdd-status](../sdd-status.md), 2026-12-16). Esta especificação depende de seus fatos: serviços da Marcic Tech, entidade legal Marcic Tech, idiomas, e-mail `carlos@marcic.tech`, prazo.
2. O app PicoOrb **tem links fixos** para `https://marcic.tech/picoorb/privacy/#en|#pt|#es` e `/picoorb/support/#en|#pt|#es`; as builds já distribuídas não mudam (issue [tap_the_dot#258](https://github.com/gitcarlosandrade/tap_the_dot/issues/258) trata da próxima release). Por isso as URLs antigas ficam como **compatibilidade**, mesmo com o conteúdo migrado.
3. A ficha das lojas e o AdMob usam hoje `marcic.tech` (suporte, política e `app-ads.txt`). Eles **passarão a usar `games.marcic.tech`** por ação do proprietário no App Store Connect, no Play Console e no AdMob, **depois** que o novo endereço estiver no ar e verificado.
4. O PicoOrb lança na App Store e no Google Play em **2027-01-08**.
5. Os textos serão **redigidos por mim e aprovados pelo proprietário**; nada de números, prazos, clientes ou prêmios é afirmado sem comprovação fornecida por ele.
6. Imagens não ficam no GitHub; o armazenamento será decidido no `/architect` (custo zero ou muito baixo).
7. A origem do nome "Marcic" (sobrenome da família) **não é publicada** sem decisão do proprietário.
8. Mudanças de DNS (subdomínio `games`) exigirão aprovação específica antes de serem feitas.
9. As capturas de tela do PicoOrb existem no projeto do jogo, em `projects/games/tap_the_dot/build/store_assets/final` (129 PNGs, 227 MB, saída local do gerador de capturas, ignorada pelo git, para iPhone 6,9", iPad, Google Play e gráfico de destaque, em pt, en e es); o site precisará de versões leves. Os **selos oficiais das lojas** serão obtidos nas páginas oficiais da Apple e do Google, com sua autorização por arquivo no momento do download.

## 3. Requisitos funcionais
Prioridade MoSCoW: **M**ust (obrigatório para 8/1), **S**hould (desejável, entra se couber), **C**ould, **W**on't (nesta entrega).

### 3.1 Comuns aos dois sites
| ID | Requisito | Prioridade | Fonte |
|---|---|---|---|
| FR-001 | Cada marca tem seu site em endereço próprio: Marcic Tech em `marcic.tech` e Marcic Games em `games.marcic.tech`. | M | Decisão do usuário |
| FR-002 | Todo conteúdo existe em **pt-BR, inglês e espanhol** (decisão do proprietário, 2026-12-16). Conteúdo sem tradução aprovada não é publicado em outro idioma (cai no pt-BR). | M | Descoberta §6 |
| FR-003 | Cada idioma de uma página tem endereço próprio e compartilhável, **exceto** as páginas legais do PicoOrb, que mantêm a URL única com âncoras `#pt`, `#en` e `#es`. | M | Restrição do app |
| FR-004 | Um **seletor de idioma** aparece em todas as páginas, mostra o idioma atual, funciona por teclado e leva à mesma página no idioma escolhido. | M | Usuário (seletor) |
| FR-005 | **Sem sugestão automática de idioma (rev. 4).** O site não mostra aviso, faixa nem redirecionamento por idioma do navegador. O idioma é o da URL; o seletor pt, en e es fica sempre visível no cabeçalho, e o conteúdo e o `hreflang` funcionam sem JavaScript. Substitui a sugestão da rev. 3. | S | Proprietário (rev. 4) |
| FR-006 | Cada página declara seu idioma e aponta suas versões alternativas (`hreflang`) para os mecanismos de busca. | M | SEO |
| FR-007 | Todas as páginas têm cabeçalho (símbolo + nome da marca, navegação, seletor de idioma) e rodapé consistentes entre si. | M | Auditoria #7 |
| FR-008 | O rodapé mostra a linha legal: Tech "© ano Marcic Tech"; Games "© ano Marcic Games, um estúdio da Marcic Tech". | M | Decisão do usuário |
| FR-009 | O rodapé mostra **razão social e CNPJ** quando fornecidos por configuração; sem o dado, nada é exibido. | S | Usuário (etapa posterior) |
| FR-010 | O rodapé mostra **links de redes sociais** somente quando configurados; nenhum link para perfil vazio. | S | Descoberta R10 |
| FR-011 | Contato por e-mail: o endereço `carlos@marcic.tech` aparece como texto visível e como link para escrever, nos dois sites; **sem formulário**. | M | Usuário |
| FR-012 | Cada site tem página de "não encontrado" nos três idiomas, com link para a página inicial. | M | Auditoria |
| FR-013 | Cada página tem título, descrição e endereço canônico próprios por idioma. | M | SEO |
| FR-014 | Cada página tem imagem e metadados de compartilhamento (Open Graph/Twitter) quando houver imagem aprovada; cada site publica `sitemap.xml` e `robots.txt`. | S | SEO |
| FR-015 | Os sites não usam cookies, analytics nem conteúdo de terceiros no carregamento. | M | Privacidade |
| FR-016 | O visual respeita `prefers-reduced-motion` e, se oferecer tema escuro, segue a preferência do sistema. | M (motion) / C (tema escuro) | Auditoria |

### 3.2 Marcic Tech (`marcic.tech`)
| ID | Requisito | Prioridade | Fonte |
|---|---|---|---|
| FR-020 | A página inicial apresenta, nesta ordem: o que a Marcic Tech faz (uma frase em linguagem simples), os **quatro serviços**, os produtos, "quem somos" e o contato. | M | Descoberta §1 |
| FR-021 | Cada um dos quatro serviços (aplicativos, sites, plataformas, migração de sistemas legados) tem nome simples, **o problema que resolve**, **uma situação em que faz sentido contratar** e uma chamada para o contato. | M | Usuário |
| FR-022 | **Linguagem para não técnicos:** nenhum termo técnico sem explicação na mesma frase; a lista de termos de controle (§9.1) é aplicada. | M | Usuário |
| FR-023 | A consultoria de migração é explicada pelo benefício ("sair de um sistema antigo para um moderno sem parar a empresa"), sem prometer prazos, garantias ou resultados não comprovados. | M | Descoberta R3 |
| FR-024 | "Quem somos" é curto e factual: empresa com CNPJ ativo desde 2014, localização do proprietário **somente se ele confirmar** e nada além do que ele aprovar. A origem do nome não é publicada. | S | Usuário |
| FR-025 | A seção de produtos apresenta a **Marcic Games** e o **PicoOrb**, com link para `games.marcic.tech`. | M | Descoberta |
| FR-026 | Não há seção de casos ou depoimentos neste lançamento; a estrutura de conteúdo permite incluir a seção depois sem refazer a página. | W (agora) | Usuário |
| FR-027 | ~~A Marcic Tech tem uma nota curta de privacidade do site: sem cookies, sem analytics…~~ **Rev. 5.1:** substituído por FR-079 (nota de privacidade das duas marcas com medição, consentimento, retenção e revogação; mantém e-mail e registro de acessos). Vale a redação anterior até o lançamento da medição. | S | Privacidade |
| FR-028 | A chamada principal ("Fale com a gente") abre a mensagem de e-mail com um assunto sugerido por serviço. | C | UX |

### 3.3 Marcic Games (`games.marcic.tech`)
| ID | Requisito | Prioridade | Fonte |
|---|---|---|---|
| FR-040 | A página inicial apresenta o estúdio (quem é, o tom vibrante e divertido), a lista de jogos (hoje o PicoOrb) e o contato. | M | Descoberta |
| FR-041 | A página do **PicoOrb** descreve o jogo (a partir da ficha oficial da loja, sem inventar recursos), mostra o estado de lançamento e leva à política de privacidade e ao suporte na própria Marcic Games (`games.marcic.tech/picoorb/privacy/` e `/picoorb/support/`). | M | Descoberta |
| FR-042 | **Selos das lojas:** antes do lançamento mostram "Em breve"; no lançamento viram links para a App Store e o Google Play, com arte oficial dos selos, sem modificação. | M | Usuário |
| FR-043 | A página do PicoOrb mostra as **capturas de tela** do jogo (as mesmas da ficha da loja, no idioma da página), em versões leves para web. | M | Usuário |
| FR-044 | **Catálogo extensível:** incluir um novo jogo exige apenas uma página no modelo padrão de jogo e uma entrada na lista, sem alterar o layout compartilhado. | M | Usuário (mais jogos) |
| FR-045 | O site informa que a Marcic Games é um estúdio da Marcic Tech, com link para `marcic.tech`. | M | Decisão do usuário |
| FR-046 | Novidades/blog e press kit não fazem parte deste lançamento; a estrutura de navegação não os impede. | W (agora) | Usuário (C) |
| FR-047 | A página do PicoOrb, a **política de privacidade** e o **suporte** vivem em `games.marcic.tech/picoorb/`, `/picoorb/privacy/` e `/picoorb/support/`, com uma seção por idioma e âncoras `#pt`, `#en` e `#es`. Este é o endereço canônico. | M | Decisão do usuário |
| FR-048 | Os selos das lojas usam a **arte oficial** da Apple e do Google, obtida das páginas oficiais, sem recolorir, recortar ou distorcer, respeitando as diretrizes de marca de cada loja. | M | Usuário |

### 3.4 Migração e compatibilidade das URLs antigas (em `marcic.tech`)
| ID | Requisito | Prioridade | Fonte |
|---|---|---|---|
| FR-060 | As URLs antigas `https://marcic.tech/picoorb/privacy/` e `/picoorb/support/` continuam respondendo no **mesmo caminho** e **levam o visitante ao conteúdo equivalente em `games.marcic.tech`**, na seção do idioma indicado pela âncora (`#en`, `#pt`, `#es`). Sem JavaScript, o visitante chega à página de destino (com o seletor de idiomas visível) e vê um link claro para ela. | M | App já distribuído |
| FR-061 | `https://marcic.tech/app-ads.txt` mantém **exatamente** o conteúdo atual, e `https://games.marcic.tech/app-ads.txt` passa a existir com o mesmo conteúdo; ambos são servidos como texto simples. | M | AdMob (o domínio do desenvolvedor nas lojas mudará) |
| FR-062 | `https://marcic.tech/picoorb/` continua respondendo e leva a `https://games.marcic.tech/picoorb/`. | M | Lojas |
| FR-063 | A política de privacidade canônica identifica o desenvolvedor e controlador como **"Marcic Tech (estúdio Marcic Games)"** e tem a data de "última atualização" revista; nenhuma outra mudança de conteúdo sem aprovação do proprietário, que revisa o texto antes de publicar. | M | Usuário, R2 |
| FR-064 | A política e o suporte permanecem disponíveis nos três idiomas **em pelo menos um dos endereços, a todo momento**, durante toda a migração; qualquer mudança de caminho, âncora ou conteúdo dessas páginas exige aprovação explícita. | M | Restrição do app |
| FR-065 | As páginas legais adotam a identidade visual da Marcic Games e **permitem voltar ao seletor de idiomas** depois de trocar de seção (defeito M1 do QA). | S | Visual-QA M1 |
| FR-066 | As URLs antigas de compatibilidade **permanecem enquanto houver versões do app que as usam**; removê-las exige decisão explícita do proprietário e evidência de que as versões antigas saíram de uso. | M | Restrição do app |
| FR-067 | Além das URLs de compatibilidade, `marcic.tech` **não contém** página, texto de produto, política ou suporte do PicoOrb; a Marcic Tech apenas apresenta a Marcic Games e o PicoOrb na seção de produtos, com link. | M | Decisão do usuário |
| FR-068 | **Ordem da migração:** o conteúdo canônico novo é publicado e verificado **antes** de as URLs antigas passarem a redirecionar e antes de o proprietário trocar os endereços nas lojas e no AdMob. | M | Segurança da migração |

### 3.5 Cobertura por idioma (decidido pelo proprietário, 2026-12-16)
| Conteúdo | pt-BR | en | es |
|---|---|---|---|
| Marcic Tech: home, 404, nota de privacidade | **M** | **M** | **M** |
| Marcic Games: home, PicoOrb, 404 | **M** | **M** | **M** |
| Política e suporte do PicoOrb | **M** | **M** | **M** |

Todos os idiomas são obrigatórios para o lançamento. Isso é o maior risco de prazo (descoberta R8/R9): o plano deve reservar tempo para tradução e revisão, e a falta de tradução aprovada bloqueia a publicação (NFR-011).

### 3.6 Identidade visual
| ID | Requisito | Prioridade | Fonte |
|---|---|---|---|
| FR-070 | Cada marca tem **símbolo + nome**, criados por mim e aprovados pelo proprietário (Tech: forma humana e acolhedora; Games: própria do estúdio e separada do orbe do PicoOrb), com versões para fundo claro e escuro, favicon e imagem de compartilhamento. **Os dois símbolos são requisito do lançamento.** | M | Brief, decisão do usuário |
| FR-071 | O calendário de criação e aprovação dos símbolos faz parte do plano de implementação e vem **antes** da construção das páginas; **não há alternativa de lançar só com o nome**. | M | Decisão do usuário (2026-12-16) |
| FR-072 | Os dois sites compartilham os **mesmos nomes de tokens e componentes** com valores visuais independentes; mudar um token compartilhado atualiza os dois sites. | M | Brief (base comum) |
| FR-073 | A Marcic Tech usa verde-petróleo como base e laranja pontual; o laranja não é usado como cor de texto sobre fundo claro (contraste). | M | Brief, cálculo de contraste |
| FR-074 | O PicoOrb mantém o orbe neon como identidade do jogo na página do jogo. O orbe **não é o logo nem o símbolo do estúdio**; enquanto o PicoOrb for o jogo em destaque, a cena do jogo (Pico, chefes e orbe) pode ser o destaque do topo da página inicial da Games. *(rev. 3)* | M | Brief; decisão do usuário (direção visual rev. 2) |

## 4. Requisitos não funcionais
| ID | Categoria | Requisito (mensurável) |
|---|---|---|
| NFR-001 | Acessibilidade | WCAG 2.2 AA em todas as páginas: 0 violações críticas na varredura automatizada e passagem manual de teclado nos modelos de página; contraste ≥ 4,5:1 para texto e ≥ 3:1 para elementos de interface; alvos clicáveis ≥ 24×24 px (ações principais ≥ 44 px). |
| NFR-002 | Acessibilidade | Todas as funções operáveis só por teclado; foco visível (contorno ≥ 2 px e ≥ 3:1); link "pular para o conteúdo"; ordem de foco lógica; `lang` correto em cada página e em cada trecho em outro idioma. |
| NFR-003 | Acessibilidade | Nenhuma animação roda com `prefers-reduced-motion`; nada pisca mais de 3 vezes por segundo; informação nunca é transmitida só por cor. Movimento que começa sozinho e dura mais de 5 s tem um controle visível, operável por teclado, para pausá-lo (WCAG 2.2.2); o movimento nunca é necessário para entender o conteúdo. *(rev. 3)* |
| NFR-004 | Desempenho | Em celular médio com 4G lenta (laboratório): LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms e pontuação Lighthouse de desempenho ≥ 90 em toda página. |
| NFR-005 | Desempenho | Primeiro carregamento ≤ 600 KB transferidos (HTML+CSS+JS ≤ 100 KB comprimidos); nenhuma imagem > 200 KB; todas com largura e altura declaradas e tamanhos responsivos. Imagens fora da primeira tela usam carregamento sob demanda; os personagens da primeira tela da página inicial da Games somam ≤ 150 KB. *(rev. 3)* |
| NFR-006 | Robustez | Conteúdo e navegação funcionam sem JavaScript; se houver JS, ≤ 20 KB comprimidos e só para melhorias (por exemplo, a pausa de animações). |
| NFR-007 | Privacidade | No primeiro carregamento, 0 cookies e 0 requisições a domínios de terceiros (só domínios controlados pelo proprietário); fontes e imagens servidas pelo próprio site ou por um domínio sob controle dele. **Rev. 5.1:** vale **0 cookies** no estado inicial, depois de recusar e depois de revogar; as únicas requisições a terceiros são as do Google da lista do ADR-0009, com consentimento negado (modo avançado); depois de aceitar valem NFR-019 e NFR-020. Vale a redação anterior até o lançamento da medição. |
| NFR-008 | Segurança | Acesso só por HTTPS (HTTP redireciona), sem conteúdo misto; links externos com `rel="noopener"`; nenhum segredo no repositório; nenhuma coleta de dados do visitante. **Rev. 5.1:** "…nenhuma coleta de dados do visitante **além dos sinais sem cookie do modo avançado (ver ADR-0009) e, com consentimento, dos eventos da lista fechada de FR-078**". Vale a redação anterior até o lançamento da medição. |
| NFR-009 | Continuidade | As URLs antigas (FR-060 a FR-062) e as canônicas (FR-047) respondem; o visitante chega ao conteúdo equivalente em ≤ 2 s e com no máximo 1 salto, preservando a âncora de idioma quando há JavaScript; verificação automática a cada publicação e uma vez por semana; uma falha bloqueia a publicação. |
| NFR-010 | Compatibilidade | Chrome, Edge e Firefox (2 últimas versões), Safari iOS ≥ 16 e Safari macOS (2 últimas); de 320 a 1920 px sem rolagem horizontal; zoom 200% e reflow a 320 px sem perda de conteúdo. |
| NFR-011 | Idiomas | 100% das mensagens existem nos idiomas do escopo (§3.5) antes de publicar; a falta de uma tradução aprovada derruba a verificação; nenhuma tradução automática vai ao ar sem revisão do proprietário. |
| NFR-012 | Manutenibilidade | Tokens e componentes compartilhados em um único lugar; incluir um novo jogo exige ≤ 2 arquivos novos (página e entrada) e nenhuma alteração no layout; documentação atualizada na mesma mudança. |
| NFR-013 | Custo | Custo recorrente de infraestrutura R$ 0 além do domínio; qualquer serviço pago (por exemplo, armazenamento de imagens) exige ADR e aprovação. |
| NFR-014 | SEO | Pontuação Lighthouse de SEO ≥ 95; páginas indexáveis; página de erro retorna HTTP 404; hreflang e canonical sem conflito. |
| NFR-015 | Conteúdo | Textos de serviço: ≤ 60 palavras cada; frases com média ≤ 20 palavras; lista de termos de controle (§9.1) respeitada; revisão por pelo menos uma pessoa sem formação técnica. |
| NFR-016 | Prazo | Os dois sites no ar **antes de 2027-01-08**; congelamento das mudanças nas URLs antigas e canônicas do PicoOrb a partir de 2027-01-04 até o lançamento, salvo correção de defeito aprovada. |
| NFR-017 | Qualidade | A cada mudança rodam: validação de HTML, verificação de links internos (incluindo a lista legada), varredura de acessibilidade e checagem de paridade de idiomas; todas passam para publicar. |
| NFR-018 | Migração segura | Nenhum momento em que a política ou o suporte estejam fora do ar nos três idiomas; reversão (restaurar as páginas completas em `marcic.tech`) em ≤ 1 hora; as trocas de endereço nas lojas e no AdMob acontecem depois da verificação do novo endereço e, de preferência, antes de 2027-01-06 (publicação da pré-venda). |

## 5. Modelo de domínio
**Entidades e valores**
- **Marca:** `Marcic Tech`, `Marcic Games` (a Games pertence à Tech). Atributos: nome, símbolo, tokens, voz.
- **Site:** pertence a uma Marca; tem domínio, idiomas atendidos e páginas.
- **Página:** pertence a um Site; tem caminho, título, descrição, idioma e alternativas por idioma.
- **Idioma:** pt-BR (padrão), en, es.
- **Serviço (Tech):** nome, problema que resolve, situação de uso, chamada para contato. Quatro registros.
- **Jogo (Games):** nome, descrição, estado (`em breve` | `disponível`), data de lançamento, links de loja, capturas, links legais.
- **LinkDeLoja:** plataforma (App Store, Google Play), URL, disponível desde.
- **DocumentoLegal:** política de privacidade e suporte do PicoOrb; controlador, data de atualização, idiomas.
- **URLLegada:** caminho antigo em `marcic.tech` + âncora por idioma, com destino canônico em `games.marcic.tech`.
- **CanalDeContato:** e-mail `carlos@marcic.tech` (texto + link).
- **RodapéLegal:** linha de direitos; razão social e CNPJ (opcionais); redes sociais (opcionais).

**Invariantes**
1. Toda URLLegada (antiga) leva ao conteúdo canônico equivalente enquanto houver versões do app que a usam.
2. Um Jogo com estado `disponível` tem ao menos um LinkDeLoja ativo; com `em breve`, nenhum selo de loja é um link.
3. Nenhuma página publica texto em um idioma sem tradução aprovada.
4. O DocumentoLegal nomeia como controlador a Marcic Tech e existe só no endereço canônico (as URLs antigas apenas levam até ele).
5. Redes sociais, CNPJ e razão social só aparecem se configurados.
6. A origem do nome "Marcic" não aparece em nenhuma página sem decisão do proprietário.

**Eventos de domínio:** `JogoLançado` (selos viram links), `ConteúdoMigrado` (URLs antigas passam a redirecionar), `PolíticaAtualizada` (data revista, revisão do proprietário), `IdiomaAdicionado`, `JogoAdicionado`, `CasoAdicionado` (futuro).

```mermaid
classDiagram
  class Marca { nome; simbolo; tokens; voz }
  class Site { dominio; idiomas }
  class Pagina { caminho; titulo; descricao; idioma }
  class Servico { nome; problema; situacao }
  class Jogo { nome; estado; dataLancamento }
  class LinkDeLoja { plataforma; url; disponivelDesde }
  class DocumentoLegal { controlador; atualizadoEm }
  class URLLegada { caminho; ancora }
  Marca "1" --> "1..*" Site
  Marca "1" <-- "0..1" Marca : estudioDe
  Site "1" --> "*" Pagina
  Site "1" --> "*" Servico : Tech
  Site "1" --> "*" Jogo : Games
  Jogo "1" --> "*" LinkDeLoja
  Jogo "1" --> "*" DocumentoLegal
  DocumentoLegal "1" --> "*" URLLegada
```

**Glossário:** Marcic Tech — empresa e site geral. Marcic Games — estúdio da Marcic Tech e site `games.marcic.tech`. PicoOrb — jogo mobile de arcade. URL legada — caminho em `marcic.tech` que o app, as lojas ou o AdMob usam. Âncora de idioma — `#pt`, `#en`, `#es` na política e no suporte. Controlador de dados — responsável legal pelo tratamento de dados na política. Termo de controle — palavra técnica que exige explicação em linguagem simples.

## 6. Segurança e privacidade
**Papéis e permissões**
| Papel | Ler | Alterar conteúdo | Alterar DNS/hospedagem |
|---|---|---|---|
| Visitante (inclusive robôs, revisores de loja, crawler do AdMob) | Sim | Não | Não |
| Proprietário/mantenedor | Sim | Sim, por mudança revisada | Sim, com aprovação específica registrada |

Não há contas, sessões nem dados por tenant. A "autorização" real é o controle do repositório e do DNS; o histórico do repositório serve de trilha de auditoria.

**Classificação de dados**
| Dado | Classe | Observação |
|---|---|---|
| Conteúdo dos sites e política | Público | Mudanças na política exigem revisão do proprietário |
| E-mail `carlos@marcic.tech` | Público (já divulgado) | Exposto a spam, risco aceito (R6) |
| CNPJ e razão social | Público | Só quando fornecidos |
| Sobrenome da família / origem do nome | Pessoal | **Não publicar** sem decisão |
| Dados dos visitantes | Nenhum coletado | A hospedagem registra acessos (informar na nota de privacidade, FR-027) |

**Retenção:** nenhuma para dados de visitantes. **Registros de auditoria:** commits e pull requests; mudanças de DNS e de URLs legadas registradas em `docs/sdd-status.md`. **Ameaças tratadas:** quebra das URLs legadas (NFR-009), texto jurídico alterado por engano (FR-063/064), conteúdo de terceiros (FR-015, NFR-007), tomada de subdomínio por registro DNS apagado (a arquitetura deve evitá-la; ver §10).

## 7. Critérios de aceitação
| ID | Cobre | Dado / Quando / Então |
|---|---|---|
| AC-001 | FR-001 | Dado que acesso `https://marcic.tech` e `https://games.marcic.tech` / Quando as páginas carregam / Então vejo respectivamente o site da Marcic Tech e o da Marcic Games, cada um com sua marca. |
| AC-002 | FR-002, NFR-011 | Dado um conteúdo do §3.5 marcado como Must em en / Quando publico sem a tradução / Então a verificação de idiomas falha e a publicação é bloqueada. |
| AC-003 | FR-002 | Dado um texto sem tradução em es / Quando abro a página em es / Então vejo o texto em pt-BR e a página declara `lang="pt-BR"` naquele trecho. |
| AC-004 | FR-003 | Dado que abro uma página da Tech em en / Quando copio o endereço / Então o endereço abre sempre em inglês. |
| AC-005 | FR-004 | Dado qualquer página / Quando navego só por teclado até o seletor e escolho "English" / Então chego à mesma página em inglês e o seletor mostra "English" como atual. |
| AC-006 | FR-005 | Dado um navegador configurado em espanhol e primeira visita / Quando abro a página inicial / Então recebo a versão em português da URL, sem aviso nem redirecionamento, e o seletor de idioma está visível e leva a es. |
| AC-007 | FR-005 | Dado qualquer visita / Quando a página carrega / Então não há aviso flutuante de idioma e o site não grava nada de idioma no navegador (nem cookie nem `localStorage`). |
| AC-008 | FR-005 | Dado um robô de busca sem idioma de navegador / Quando indexa a página / Então recebe o conteúdo sem redirecionamento obrigatório. |
| AC-009 | FR-006, FR-013, NFR-014 | Dado qualquer página / Quando inspeciono o código / Então há `lang`, `hreflang` das alternativas, título, descrição e canônico próprios. |
| AC-010 | FR-007 | Dado as páginas dos dois sites / Quando comparo cabeçalho e rodapé / Então a estrutura é a mesma, mudando só a marca. |
| AC-011 | FR-008 | Dado o rodapé de cada site / Quando leio a linha legal / Então a Tech mostra "Marcic Tech" e a Games mostra "Marcic Games, um estúdio da Marcic Tech". |
| AC-012 | FR-009 | Dado que o CNPJ não foi configurado / Quando abro o rodapé / Então nenhum campo vazio ou texto "CNPJ" aparece; dado que foi configurado, aparece. |
| AC-013 | FR-010 | Dado que nenhuma rede social está configurada / Quando abro o rodapé / Então não há ícone nem link de rede social. |
| AC-014 | FR-011 | Dado qualquer página / Quando procuro o contato / Então vejo `carlos@marcic.tech` escrito e um link que abre o programa de e-mail; não há formulário. |
| AC-015 | FR-012 | Dado um endereço inexistente em cada site / Quando abro / Então recebo HTTP 404 com texto claro e link para a página inicial. |
| AC-016 | FR-014 | Dado a página inicial / Quando compartilho em uma rede / Então aparece título, descrição e imagem aprovados; dado que não há imagem, a página não quebra. |
| AC-017 | FR-015, NFR-007 | Dado o primeiro carregamento com o painel de rede aberto / Quando a página termina de carregar / Então 0 cookies e 0 requisições a domínios de terceiros. *(Rev. 5.1: com a medição no ar, o AC-017 passa a ser o AC-088: 0 cookies e só os endereços do Google da lista; o estado aceito é o AC-062.)* |
| AC-018 | FR-016, NFR-003 | Dado `prefers-reduced-motion: reduce` / Quando abro qualquer página / Então nenhuma animação roda. |
| AC-019 | FR-020 | Dado a página inicial da Tech / Quando rolo / Então encontro, nesta ordem, o que a empresa faz, os 4 serviços, os produtos, "quem somos" e o contato. |
| AC-020 | FR-021 | Dado cada um dos 4 serviços / Quando leio o bloco / Então há nome simples, problema resolvido, uma situação de uso e uma chamada para contato. |
| AC-021 | FR-022, NFR-015 | Dado os textos de serviço / Quando a verificação de termos de controle roda / Então nenhum termo da lista aparece sem explicação na mesma frase. |
| AC-022 | FR-022, NFR-015 | Dado uma pessoa sem formação técnica / Quando lê a página inicial e responde "o que a empresa faz e como falo com ela?" / Então responde corretamente sem pedir ajuda. |
| AC-023 | FR-023 | Dado o texto da migração de sistemas legados / Quando revisado / Então não há prazo, garantia, número, cliente ou prêmio sem comprovação anexada. |
| AC-024 | FR-024 | Dado a seção "Quem somos" / Quando revisada / Então só contém fatos aprovados pelo proprietário e não menciona a origem do nome. |
| AC-025 | FR-025 | Dado a seção de produtos / Quando clico em Marcic Games / Então chego a `games.marcic.tech` (e a página do PicoOrb está a um clique). |
| AC-026 | FR-026 | Dado a página inicial / Quando procuro casos ou depoimentos / Então não existem; e a estrutura aceita incluí-los (verificado na revisão do modelo). |
| AC-027 | FR-027 | Dado a nota de privacidade / Quando leio / Então diz que não há cookies nem analytics e informa o uso do e-mail e o registro de acessos da hospedagem. *(Rev. 5: substituído por AC-066.)* |
| AC-028 | FR-040 | Dado a página inicial da Games / Quando abro / Então vejo o estúdio, o PicoOrb na lista de jogos e o contato. |
| AC-029 | FR-041 | Dado a página do PicoOrb / Quando abro / Então vejo descrição fiel à ficha oficial e links de privacidade e suporte em `games.marcic.tech`. |
| AC-030 | FR-042, invariante 2 | Dado o jogo "em breve" / Quando abro a página / Então os selos mostram "Em breve" e não são links; dado o jogo "disponível", os selos levam às lojas e usam a arte oficial. |
| AC-031 | FR-042 | Dado o dia do lançamento (2027-01-08) / Quando o proprietário atualiza o estado do jogo / Então a mudança chega ao ar em até 1 hora sem alterar o layout. |
| AC-032 | FR-043 | Dado a página do PicoOrb em cada idioma / Quando rolo / Então vejo as capturas aprovadas daquele idioma, leves (≤ 200 KB cada), com texto alternativo e sem deslocar o conteúdo ao carregar. |
| AC-033 | FR-044, NFR-012 | Dado um novo jogo fictício / Quando adiciono uma página no modelo e uma entrada na lista / Então ele aparece no site com ≤ 2 arquivos novos e nenhum ajuste de layout. |
| AC-034 | FR-045 | Dado o site da Games / Quando procuro a ligação com a Tech / Então encontro "um estúdio da Marcic Tech" com link para `marcic.tech`. |
| AC-035 | FR-060, NFR-009 | Dado cada URL antiga (`marcic.tech/picoorb/privacy/` e `/picoorb/support/` com `#en`, `#pt` e `#es`) / Quando abro com JavaScript / Então chego em ≤ 2 s à página correspondente em `games.marcic.tech`, com a seção do idioma no início da tela; sem JavaScript, chego à página de destino com o seletor de idiomas visível e vejo o link para ela. |
| AC-036 | FR-061 | Dado `https://marcic.tech/app-ads.txt` e `https://games.marcic.tech/app-ads.txt` / Quando baixo / Então os dois têm o mesmo conteúdo (o atual, uma linha) e tipo texto simples. |
| AC-037 | FR-062 | Dado `marcic.tech/picoorb/` / Quando abro / Então chego a `games.marcic.tech/picoorb/` (e vejo um link visível se o redirecionamento falhar). |
| AC-038 | FR-063 | Dado a política canônica / Quando leio os três idiomas / Então o controlador é "Marcic Tech (estúdio Marcic Games)" e a data de atualização foi revista; uma comparação com a versão anterior mostra que nenhuma outra frase mudou sem aprovação. |
| AC-039 | FR-064 | Dado qualquer momento da migração / Quando acesso a política e o suporte nos três idiomas / Então ao menos um dos endereços (antigo ou novo) mostra o conteúdo completo; e uma alteração de caminho, âncora ou texto não aprovada não é publicada. |
| AC-040 | FR-065 | Dado que estou lendo a seção em espanhol da política / Quando quero mudar de idioma / Então consigo voltar ao seletor com um controle visível, sem rolar até o topo à mão. |
| AC-041 | FR-066, NFR-009 | Dado uma URL antiga removida de propósito em um teste / Quando a verificação roda / Então a publicação é bloqueada. |
| AC-042 | FR-070 | Dado cada marca / Quando inspeciono cabeçalho, favicon e imagem de compartilhamento / Então vejo símbolo + nome nas versões clara e escura. |
| AC-043 | FR-070, FR-071 | Dado o dia 2027-01-07 / Quando verifico os dois sites / Então ambos mostram símbolo + nome aprovados pelo proprietário; e o plano mostra a data dos símbolos antes do início das páginas. |
| AC-044 | FR-072 | Dado um token compartilhado alterado / Quando publico os dois sites / Então ambos refletem o novo valor; dado uma troca de cor da Tech, a Games não muda. |
| AC-045 | FR-073, NFR-001 | Dado a Marcic Tech / Quando meço o contraste das combinações usadas / Então nenhum texto laranja sobre fundo claro e todos os pares ≥ 4,5:1 (3:1 para elementos de interface). |
| AC-046 | FR-074 | Dado a página do PicoOrb / Quando vejo o orbe / Então ele aparece como identidade do jogo; a página inicial da Games não o usa como logo nem como símbolo do estúdio (a cena do jogo no topo é conteúdo, não identidade do estúdio). |
| AC-047 | NFR-001, NFR-002 | Dado cada modelo de página / Quando passo por teclado e rodo a varredura automática / Então 0 violações críticas, foco visível e link "pular para o conteúdo" funcionando. |
| AC-048 | NFR-004, NFR-005 | Dado Lighthouse móvel em cada página / Quando mede / Então desempenho ≥ 90, LCP ≤ 2,5 s, CLS ≤ 0,1 e ≤ 600 KB no primeiro carregamento; as imagens fora da primeira tela têm `loading="lazy"` e os personagens da primeira tela da Games somam ≤ 150 KB. |
| AC-049 | NFR-006 | Dado JavaScript desativado / Quando navego / Então todo o conteúdo e a navegação funcionam. |
| AC-050 | NFR-008 | Dado `http://` de cada domínio / Quando acesso / Então redireciona para `https://` e não há conteúdo misto. |
| AC-051 | NFR-010 | Dado 320, 768 e 1920 px, e zoom de 200% / Quando navego por todas as páginas / Então não há rolagem horizontal nem conteúdo cortado. |
| AC-052 | NFR-013 | Dado a lista de serviços usados / Quando reviso / Então o custo recorrente é R$ 0 (além do domínio) ou há ADR aprovado. |
| AC-053 | NFR-016 | Dado 2027-01-07 / Quando verifico os dois sites / Então estão no ar com os requisitos Must atendidos. |
| AC-054 | NFR-017 | Dado uma mudança com link quebrado, HTML inválido ou tradução ausente / Quando as verificações rodam / Então falham e bloqueiam a publicação. |
| AC-055 | FR-047 | Dado `games.marcic.tech/picoorb/`, `/picoorb/privacy/` e `/picoorb/support/` / Quando abro cada uma / Então respondem 200 e as duas últimas têm seções em pt, en e es com as âncoras `#pt`, `#en` e `#es` funcionando. |
| AC-056 | FR-048 | Dado os selos das lojas / Quando comparo com a arte oficial baixada / Então são idênticos (sem recolorir, recortar ou distorcer) e levam às fichas corretas quando o jogo está disponível. |
| AC-057 | FR-067 | Dado `marcic.tech` / Quando percorro todas as páginas e o mapa do site / Então não há página, texto de produto, política ou suporte do PicoOrb além das URLs de compatibilidade e do link na seção de produtos. |
| AC-058 | FR-068, NFR-018 | Dado que a verificação do novo endereço não passou / Quando alguém tenta ativar o redirecionamento das URLs antigas / Então a ativação não é feita; e, em um ensaio de reversão, as páginas completas voltam a `marcic.tech` em ≤ 1 hora. |
| AC-059 | FR-066 | Dado um pedido de remoção das URLs antigas / Quando o proprietário não aprovou com evidência de que as versões antigas saíram de uso / Então elas permanecem. |
| AC-060 | NFR-003 | Dado a página inicial da Games com movimento automático (orbe e personagens) / Quando navego só por teclado / Então encontro o botão "Pausar animações", ele para o movimento e "Retomar animações" o reativa; com `prefers-reduced-motion: reduce` nada se move e o botão não aparece. *(rev. 3)* |

## 8. Rastreabilidade
| Requisito | Critérios |
|---|---|
| FR-001 | AC-001 |
| FR-002 | AC-002, AC-003 |
| FR-003 | AC-004 |
| FR-004 | AC-005 |
| FR-005 | AC-006, AC-007, AC-008 |
| FR-006, FR-013 | AC-009 |
| FR-007 | AC-010 |
| FR-008 | AC-011 |
| FR-009 | AC-012 |
| FR-010 | AC-013 |
| FR-011 | AC-014 |
| FR-012 | AC-015 |
| FR-014 | AC-016 |
| FR-015 | AC-017 |
| FR-016 | AC-018 |
| FR-020 | AC-019 |
| FR-021 | AC-020 |
| FR-022 | AC-021, AC-022 |
| FR-023 | AC-023 |
| FR-024 | AC-024 |
| FR-025 | AC-025 |
| FR-026 | AC-026 |
| FR-027 | AC-027 |
| FR-028 | (Could; sem critério até ser priorizado) |
| FR-040 | AC-028 |
| FR-041 | AC-029 |
| FR-042 | AC-030, AC-031 |
| FR-043 | AC-032 |
| FR-047 | AC-055 |
| FR-048 | AC-056 |
| FR-044 | AC-033 |
| FR-045 | AC-034 |
| FR-046 | (Won't agora) |
| FR-060 | AC-035 |
| FR-061 | AC-036 |
| FR-062 | AC-037 |
| FR-063 | AC-038 |
| FR-064 | AC-039 |
| FR-065 | AC-040 |
| FR-066 | AC-041, AC-059 |
| FR-067 | AC-057 |
| FR-068 | AC-058 |
| FR-070 | AC-042, AC-043 |
| FR-071 | AC-043 |
| FR-072 | AC-044 |
| FR-073 | AC-045 |
| FR-074 | AC-046 |
| NFR-001, NFR-002 | AC-045, AC-047 |
| NFR-003 | AC-018, AC-060 |
| NFR-004, NFR-005 | AC-048 |
| NFR-006 | AC-049 |
| NFR-007 | AC-017 |
| NFR-008 | AC-050 |
| NFR-009 | AC-035, AC-041 |
| NFR-010 | AC-051 |
| NFR-011 | AC-002 |
| NFR-012 | AC-033 |
| NFR-013 | AC-052 |
| NFR-014 | AC-009 |
| NFR-015 | AC-021, AC-022 |
| NFR-016 | AC-053 |
| NFR-017 | AC-054 |
| NFR-018 | AC-058 |

## 9. Anexos de conteúdo
### 9.1 Termos de controle (exigem explicação na mesma frase)
API, back-end, front-end, framework, stack, cloud/nuvem, servidor, banco de dados, deploy, DevOps, microsserviços, refatoração, legado (se usado sem explicação), SaaS, responsivo, UX/UI, integração, escalável, código-fonte, repositório. A lista é um ponto de partida e pode crescer na revisão com a pessoa não técnica.

### 9.2 Textos de serviço (apenas estrutura; redação na implementação, com aprovação)
Cada serviço: **Nome simples** · **O problema que resolve** (1 frase) · **Quando faz sentido** (1 situação do dia a dia) · **Chamada** ("Fale com a gente"). Nenhum número, prazo, cliente ou prêmio.

## 10. UX/UI
Detalhes em [docs/design/ux-specification.md](../design/ux-specification.md). Resumo: IA enxuta (Tech: uma página com seções; Games: início, jogo, contato), jornadas J1 a J5 da descoberta, matriz de estados para um site estático (sem carregamento de dados), seletor de idioma permanente, e orçamentos de desempenho e acessibilidade nos NFR-001 a NFR-006.

## 11. Perguntas abertas e conflitos com a descoberta
**Conflito com a descoberta aprovada (resolvido por decisão do proprietário em 2026-12-16):** a descoberta mantinha as URLs do PicoOrb em `marcic.tech` "por enquanto". O proprietário decidiu: **nada do jogo fica em `marcic.tech`**. Efeito: a política, o suporte e a página do jogo passam a viver em `games.marcic.tech`; as URLs antigas viram compatibilidade permanente (porque o app já distribuído as abre); as lojas e o AdMob serão atualizados pelo proprietário. A descoberta foi revisada (rev. 5) e a mudança registrada em `docs/sdd-status.md`.

**Decisões do proprietário já tomadas (2026-12-16):** todos os idiomas obrigatórios; símbolos obrigatórios no lançamento, criados por mim; capturas vêm do projeto do jogo e selos oficiais vêm da internet; congelamento das URLs de 2027-01-04 a 2027-01-08; nada do jogo em `marcic.tech`.

**Ainda abertas (nenhuma bloqueia a arquitetura):**
1. **Troca de endereços nas lojas e no AdMob:** você faz no App Store Connect, no Play Console e no AdMob (política, suporte, site do desenvolvedor) quando eu avisar que `games.marcic.tech` foi verificado? E qual é, hoje, o conteúdo desses campos?
2. **Calendário dos símbolos:** proponho duas propostas de símbolo por marca até 2026-12-22 e escolha até 2026-12-24. Tudo bem?
3. **Download dos selos oficiais:** vou pedir sua autorização por arquivo (nome, origem, tamanho) no momento do download. E das capturas: qual conjunto usar (iPhone 6,9" ou Google Play, hoje em `build/store_assets/final`)? Posso gerar versões leves para web?
4. **Redirecionamento permanente:** as URLs antigas de `marcic.tech` ficam por tempo indeterminado, até você decidir removê-las com evidência de que as versões antigas do app saíram de uso. Tudo bem?
5. **Tema escuro (FR-016):** quer tema escuro automático nos dois sites, ou só claro na Tech e vibrante na Games?
6. **Redação dos textos de serviço e "Quem somos":** posso redigir para você revisar; que informações quer incluir (por exemplo, cidade, foto)?
7. **Nota de privacidade do site (FR-027):** quer incluir já no lançamento?
8. **DNS do subdomínio `games`:** a criação do registro será pedida com aprovação específica na implementação.
