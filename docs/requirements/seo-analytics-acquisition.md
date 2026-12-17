# Especificação: SEO, Analytics e captação de clientes (rev. 5 da especificação dos sites)

- Status: **Aprovada com alterações pelo proprietário em 2026-12-16 (rev. 5.1).** A proposta anterior (rev. 5) foi aprovada com estas mudanças, ditas por ele: **modo avançado do Consent Mode do Google**, **fazer tudo o que está descrito em SEO e captação** (os itens Should viram Must), **captação agressiva, começando pelo PicoOrb e sua página de destino** para captar jogadores. As mudanças estão incorporadas abaixo e marcadas "(5.1)". Fase 2 (Specification).
- Base: [discovery aprovado em 2026-12-16](../product/discovery-seo-analytics-acquisition.md) ("Aprovo com todo o analytics. Eu sou o dono do projeto"). Complementa [sites-marcic.md](sites-marcic.md), cujos requisitos NFR-007, NFR-008, FR-027, AC-017 e AC-027 mudam por esta revisão (§2).
- Numeração: continua a da especificação dos sites (FR-075 em diante, NFR-019 em diante, AC-061 em diante).
- Descreve **o quê e por quê**. Ferramentas, ADRs, estrutura de arquivos e scripts pertencem ao `/architect`.

## 1. Decisões do proprietário que moldam esta especificação
| # | Decisão | Efeito |
|---|---|---|
| D-1 | Analytics **completo, com consentimento** | Medição de audiência (Google Analytics 4) nas duas marcas, só depois de o visitante aceitar |
| D-2 | A Tech parte do zero e o Games é só orgânico | Sem anúncios pagos; o plano usa busca, rede profissional, indicação, loja, comunidades e vídeo curto |
| D-3 | 1 a 2 horas por semana de conteúdo | Adicionar um artigo, caso ou post precisa ser barato (NFR-026); entrega inicial é feita agora, não depende de rotina |
| D-4 | Sem foto do fundador; todo o conteúdo atual aprovado | "Quem somos" fica como está |
| D-5 | T-91 (liberar a indexação) vem depois do discovery | Condicionado à lista de prontidão (FR-091); meta até 2027-01-03, quando o modo de avaliação expira |
| D-6 | O que o proprietário decide, vale | Os conflitos C1 a C5 do discovery ficam resolvidos a favor do analytics; **os riscos continuam registrados** (§7) e a revisão jurídica da LGPD é **recomendada, não bloqueia** |
| D-7 (5.1) | **Modo avançado** do Consent Mode: as tags do Google carregam na abertura, com tudo negado por padrão, e enviam sinais **sem cookie** mesmo antes do aceite e depois de recusar | Substitui o "modo básico" da rev. 5; contradiz a versão da NFR-019 que dizia "0 requisições a terceiros antes do aceite" (reescrita abaixo). **O visitante precisa ser informado** (FR-076, FR-079) |
| D-8 (5.1) | "Faça tudo descrito" | FR-080, FR-089, FR-090, FR-094, FR-095 e FR-096 passam de Should para **Must** |
| D-9 (5.1) | Captação **agressiva**, começando pelo PicoOrb | Ordem de entrega: (1) página do PicoOrb como landing, (2) medição e consentimento, (3) base de SEO, (4) páginas da Tech, (5) planos. "Agressivo" vale **dentro do que já foi aprovado**: sem verba de mídia (D-2), sem formulário nem captura de e-mail (contato só por e-mail), sem pixels de anúncio. **Qualquer coisa além disso eu pergunto antes** |

## 2. Revisões a requisitos já aprovados (rev. 5)
| Requisito | Antes (aprovado) | Depois (proposto) |
|---|---|---|
| **NFR-007** Privacidade | No primeiro carregamento, 0 cookies e 0 requisições a domínios de terceiros | **(5.1)** No estado inicial, depois de recusar e depois de revogar: **0 cookies**, e requisições **só** aos endereços do Google da lista do ADR-0009, com consentimento negado (modo avançado). Depois de aceitar: cookies só do Google Analytics (NFR-019, NFR-020) |
| **NFR-008** Segurança | "...nenhuma coleta de dados do visitante" | "...nenhuma coleta de dados do visitante **além dos sinais sem cookie do modo avançado e, com consentimento, dos eventos da lista fechada (FR-078)**" |
| **FR-027** Nota de privacidade | Sem cookies, sem analytics, e-mail só para responder, hospedagem registra acessos | A nota passa a dizer **o que é medido, por quê, quem recebe (Google), por quanto tempo, como recusar e revogar**, mantendo o uso do e-mail e o registro de acessos da hospedagem (FR-079); nas duas marcas |
| **AC-017** | 0 cookies e 0 terceiros no primeiro carregamento | **(5.1)** Substituído por AC-088 (estado inicial, recusado e revogado: 0 cookies e só os endereços do Google da lista, com consentimento negado); AC-062 cobre o estado aceito |
| **AC-027** | A nota diz que não há cookies nem analytics | Substituído por AC-066 |
Efeito colateral: os textos legais travados por hash (`shared/legal/`, privacidade e suporte do **app**) **não mudam**. Só mudam arquivos de conteúdo do site.

## 3. Requisitos funcionais

### 3.1 Consentimento e medição
| ID | Requisito | Prior. | Origem |
|---|---|---|---|
| FR-075 | Os dois sites medem a audiência com Google Analytics 4 no **modo avançado do Consent Mode (5.1)**. As tags carregam quando a página abre, com `analytics_storage`, `ad_storage`, `ad_user_data` e `ad_personalization` **negados por padrão**. Enquanto negado (antes de responder, depois de recusar e depois de revogar) o Google só recebe sinais **sem cookie e sem identificador persistente** (o endereço de rede e dados do navegador, como user agent e página de origem, chegam ao Google); só depois de **Aceitar** `analytics_storage` passa a concedido e os cookies de medição são gravados. `ad_storage`, `ad_user_data` e `ad_personalization` **nunca** são concedidos | M | D-1, D-7 |
| FR-076 | Na primeira visita aparece uma **faixa de consentimento** nos três idiomas, na língua da página: texto curto, botões **Aceitar** e **Recusar com o mesmo destaque**, e link "Saiba mais" para a nota de privacidade. **O texto diz com clareza (5.1) que, mesmo ao recusar, o Google recebe sinais de acesso sem cookie e sem identificador persistente, e que o endereço de rede e dados do navegador chegam a ele; o texto não pode sugerir que recusar não envia nada.** Não cobre o conteúdo principal, não impede rolar nem usar a página e não é modal | M | D-1, D-7 |
| FR-077 | A escolha é lembrada no navegador do visitante (sem cookie do site) por até 12 meses ou até ser mudada; **recusar** ou **não responder** significa "não conceder". Em qualquer página há um controle permanente (**"Preferências de privacidade"**, no rodapé) para rever e **revogar** a escolha; revogar passa `analytics_storage` a negado e **apaga os cookies de medição com o mesmo domínio e caminho com que foram gravados (5.1)**. **Em todo carregamento em que o estado não for "concedido" (inclusive escolha vencida ou de versão antiga do texto), os cookies de medição que existirem são apagados (5.1)**. Aceitar em um site não vale para o outro: a escolha é **por site** | M | D-1 |
| FR-078 | Depois do consentimento, são medidos **só estes eventos**, sem dados pessoais nos parâmetros (nunca o e-mail do visitante nem o texto digitado): visualização de página (com idioma e site); clique no contato por WhatsApp (`contact_click`, com o canal e, na Tech, o serviço do assunto; **nunca** o texto da mensagem inicial); clique em "Conhecer a Marcic Games" e "Conhecer o PicoOrb"; clique em cada botão de loja (App Store e Google Play); visualização da página "Baixar"; clique em download do kit de imprensa; troca de idioma; início do vídeo, se houver | M | D-1, discovery §4 |
| FR-079 | **Notas de privacidade do site** (Tech e Games, 3 idiomas) descrevem: o que é medido e para quê, que o Google recebe os dados, **que sinais sem cookie e sem identificador persistente, com o endereço de rede e dados do navegador, chegam ao Google mesmo sem consentimento (5.1), a base legal desse envio e a transferência internacional de dados**, o período de retenção, a base legal, como recusar e revogar, o uso do e-mail para responder e o registro de acessos da hospedagem, e o contato do responsável. A Games ganha uma nota própria (hoje não tem). **Os textos novos precisam da aprovação do proprietário**; a nota atual da Tech ("sem cookies nem análise") só sai no mesmo lançamento em que a medição entra | M | D-1, D-7, FR-027 |
| FR-080 | **Visão unificada (5.1: Must)** de `marcic.tech` e `games.marcic.tech`: a mesma propriedade de medição e a ligação entre domínios do Google Analytics, que só vale para quem consentiu **nos dois** sites. Cada site grava o cookie de medição **só no próprio endereço**, nunca num domínio compartilhado, para que recusar em um site não deixe cookie dele no outro | M | discovery §4 |
| FR-081 | A **configuração da propriedade de medição** fica documentada e conservadora: retenção mais curta que atenda às metas, **sinais do Google e personalização de anúncios desativados (5.1: no código e na propriedade)**, sem compartilhamento de dados com outros produtos do Google, acesso só da conta do proprietário com verificação em duas etapas | M | D-6 |
| FR-082 | Os links de divulgação usam **parâmetros UTM** segundo uma convenção documentada; a medição preserva origem, meio e campanha (inclusive QR e redes) | M | D-2 |
| FR-100 (5.1) | **Duas propriedades de medição:** uma de **avaliação** (usada enquanto o modo de avaliação estiver ligado, para as visitas do proprietário não poluírem os números) e a **de produção** (usada depois do T-91). A troca é uma mudança de configuração, feita no mesmo ato do T-91. Nenhuma medição é carregada se o identificador da propriedade não estiver configurado | M | D-5, D-7 |

### 3.2 SEO técnico (as duas marcas)
| ID | Requisito | Prior. | Origem |
|---|---|---|---|
| FR-083 | Cada site publica `robots.txt` que permite o rastreamento (quando o modo de avaliação terminar), aponta o sitemap e **continua bloqueando** páginas de compatibilidade e de erro quando for o caso | M | discovery §3 |
| FR-084 | Cada página indexável tem **título único** (até 60 caracteres), **descrição única** (até 160), um único `<h1>`, `canonical`, `hreflang` nos três idiomas e `x-default`, no idioma da página | M | NFR-025 |
| FR-085 | Cada página tem **Open Graph e Twitter Card** (título, descrição, tipo, idioma e `og:locale:alternate`) e uma **imagem de compartilhamento 1200×630** por marca e idioma, com texto alternativo; ao colar o link em redes e mensageiros aparece cartão com imagem e texto corretos | M | discovery §3 |
| FR-086 | **Dados estruturados** coerentes com o conteúdo visível, gerados a partir do **mesmo conteúdo** que a página mostra: Tech: `Organization` (nome, logotipo, e-mail de contato, perfis de redes quando existirem) e `WebSite`; Games: `Organization`, `WebSite` e, na página do jogo, `VideoGame` combinado com `MobileApplication` (gratuito, plataformas, disponibilidade, links das lojas quando existirem); `BreadcrumbList` nas páginas internas; `FAQPage` só onde há perguntas visíveis. Sem marcação de avaliações ou dados que a página não mostre. **O Google só dá resultado enriquecido de aplicativo com avaliação ou resenha (confirmado na documentação em 2026-12-16): antes de o jogo ter avaliações reais, a marcação é válida e fiel, mas não gera resultado enriquecido, e é proibido inventar nota** | M | discovery §3 |
| FR-087 | O **Search Console** de cada domínio está verificado e com os sitemaps enviados; a verificação **não depende de acesso ao DNS** (arquivo ou meta tag publicados pelo site) | M | discovery §9 |
| FR-088 | As imagens têm texto alternativo útil nos três idiomas, dimensões declaradas, formato eficiente e carregamento tardio fora da primeira tela (já exigido; passa a valer também para imagens novas) | M | NFR-004/005 |

### 3.3 Marcic Tech: ser achada e converter
| ID | Requisito | Prior. | Origem |
|---|---|---|---|
| FR-089 | **(5.1: Must)** A Tech tem **uma página por serviço** (aplicativos para celular, sites, sistemas online, troca de sistemas antigos), em `/servicos/<nome>/`, nos três idiomas. Cada uma explica, para quem não é técnico: o problema, quando faz sentido, **como trabalhamos** (de 3 a 4 passos), **perguntas frequentes** (de 4 a 6) e o contato por e-mail com o assunto do serviço. As linhas de serviço da home passam a levar a essas páginas; o contato continua um clique | M | D-2, D-8 |
| FR-090 | **(5.1: Must)** A Tech tem uma página de **caso** do PicoOrb (`/casos/picoorb/`): o que foi entregue (aplicativo para iPhone e Android, contas, ranking, missões, 3 idiomas), por quê, o que a empresa fez e links para o jogo, sem números inventados; modelo reutilizável para novos casos | M | D-2, D-8 |
| FR-091 | **Lista de prontidão para liberar a indexação (T-91)**: FR-083 a FR-088 em produção; `noindex` removido por uma única mudança de configuração do modo de publicação; sitemap e `robots.txt` corretos; Search Console verificado; nota de privacidade e faixa funcionando; nenhuma página interna de compatibilidade indexável por engano; aprovação do proprietário | M | D-5 |

### 3.4 Marcic Games: levar o jogador à loja
| ID | Requisito | Prior. | Origem |
|---|---|---|---|
| FR-092 | A página do PicoOrb tem **chamada para instalar** acima da dobra: botões das lojas quando o jogo estiver publicado, e antes disso o estado "Em breve" com a data (texto, nunca botão morto). Os selos oficiais só entram com a autorização por arquivo já definida (FR-048) | M | D-2 |
| FR-093 | Existe uma página **Baixar** (`/picoorb/baixar/`) com os dois botões de loja, que **destaca** a loja do sistema do visitante e funciona sem JavaScript. Um **QR code** na página do jogo (visível em telas largas) leva a ela com UTM de origem "qr" | M | D-2 |
| FR-094 | **(5.1: Must)** A página do PicoOrb tem um **vídeo curto** do jogo hospedado no próprio site (sem incorporar terceiros, sem início automático, com legenda ou transcrição, cartaz leve e orçamento de peso definido na arquitetura). **Depende de um vídeo existir**; o proprietário fornece o arquivo ou autoriza a gravação a partir das capturas do jogo. Sem o vídeo no dia, a página funciona igual | M | D-2, D-8 |
| FR-095 | **(5.1: Must)** Existe um **kit de imprensa** (`/picoorb/imprensa/`): descrição curta e longa, fatos (plataformas, preço, data, estúdio, contato), logotipo, capturas e arte dos personagens em alta qualidade para baixar, nos três idiomas | M | D-2, D-8 |
| FR-096 | **(5.1: Must)** A página do jogo tem **estrutura de busca**: título e descrição por idioma com a palavra do jogo e a categoria ("jogo de reflexo para celular"), cabeçalhos que respondem às dúvidas comuns e seção de perguntas frequentes (de 4 a 6) | M | discovery §3, D-8 |

### 3.5 Planos (entregáveis que não são código)
| ID | Entregável | Prior. |
|---|---|---|
| FR-097 | **Plano de captação de clientes da Tech** (`docs/marketing/captacao-tech.md`): público-alvo, mensagem, palavras-chave em pt-BR, canais sem verba (busca, LinkedIn, indicações e parcerias, diretórios, o PicoOrb como prova), cadência **dentro de 1 a 2 h por semana**, metas de 90 dias e o ritual mensal de revisão | M |
| FR-098 | **Plano de lançamento orgânico do PicoOrb** (`docs/marketing/lancamento-picoorb.md`): calendário de 3 semanas antes a 4 depois de 2027-01-08, canais (loja, comunidades, vídeo curto, imprensa de nicho, criadores pequenos sem pagamento), conteúdos prontos e metas de instalação | M |
| FR-099 | **Guia de medição** (`docs/marketing/medicao.md`): convenção de UTM, o que cada painel mostra (GA4, Search Console, App Store Connect, Play Console), os 6 números do relatório mensal e como ler | M |

## 4. Requisitos não funcionais
| ID | Categoria | Requisito |
|---|---|---|
| NFR-019 | Privacidade | **(5.1)** **0 cookies** no estado inicial, depois de recusar e depois de revogar. Nesses estados as **únicas** requisições a terceiros são as do Google, para os endereços da lista fechada do ADR de medição, enviadas com todo consentimento negado; nenhum outro terceiro. Depois de aceitar, cookies só do Google Analytics (nome e validade listados no ADR). `ad_storage`, `ad_user_data` e `ad_personalization` ficam sempre negados. A escolha nunca vem pré-marcada e recusar é tão fácil quanto aceitar (mesmo destaque, mesmo número de cliques) |
| NFR-020 | Segurança | **(5.1)** A política de segurança de conteúdo permite **apenas as origens da lista fechada do ADR** para o script de medição e seus destinos, **só nos sites com medição configurada**; continua sem `unsafe-inline` e `unsafe-eval`. A ordem é fixa: o consentimento padrão (tudo negado) é definido **antes** de o script do Google carregar, por arquivo do próprio domínio. O script do Google é carregado depois da renderização e nunca bloqueia a página |
| NFR-021 | Desempenho | **(5.1)** O JavaScript **próprio** continua ≤ 20 KB comprimidos, incluindo a faixa e o consentimento (acréscimo ≤ 3 KB). Como o script do Google agora carrega em todos os estados, a meta de Lighthouse móvel passa a ser desempenho ≥ **90** (era ≥ 95 antes do consentimento e ≥ 85 depois) **nos dois estados**, e os orçamentos de peso e de terceiros são **medidos na primeira entrega e fixados nela** (medido no spike A-01: o `gtag.js` pesa ≈ 160 KB transferidos; orçamento de terceiros fixado em ≤ 175 KB, a confirmar no A-61). CLS ≤ 0,1 em todos os estados; a faixa **não** gera deslocamento de layout |
| NFR-022 | Acessibilidade | A faixa e o controle de preferências cumprem WCAG 2.2 AA: operáveis por teclado na ordem natural (sem prender o foco), nomes acessíveis, contraste, alvos ≥ 44 px, texto até 200%, `prefers-reduced-motion`; **não esconde** o botão "Pausar animações" nem as chamadas principais; leitor de tela anuncia o estado ao mudar |
| NFR-023 | Desempenho de busca | Core Web Vitals "bons" (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1) no Lighthouse móvel antes e depois do consentimento e, quando houver dados, no relatório de campo do Search Console |
| NFR-024 | Paridade | Todo texto novo, metadado, imagem de compartilhamento e dado estruturado existem nos três idiomas e passam na verificação de paridade |
| NFR-025 | Qualidade de SEO | Verificação automática no `npm run verify` para: título (≤ 60) e descrição (≤ 160) únicos, um `<h1>`, `canonical`, `hreflang` recíproco, imagem de compartilhamento existente e do tamanho certo, dados estruturados que **parseiam como JSON** e cujo conteúdo coincide com o texto da página, sitemap sem URL `noindex` |
| NFR-026 | Manutenibilidade | Criar um artigo, caso ou página de serviço novo exige **só os arquivos de conteúdo por idioma** (modelo existente), sem mexer em código, e cabe no tempo de 1 a 2 h semanais |
| NFR-027 | Operação | Mudar o texto da faixa ou da nota de privacidade **versiona** a escolha: quem consentiu numa versão antiga é consultado de novo quando o texto mudar de forma material |

## 5. Modelo de domínio (acréscimos)
- **EscolhaDeConsentimento** (valor: aceito, recusado, sem resposta; idioma; versão do texto; data; site). Guardada só no navegador do visitante.
- **EventoDeMedição** (nome da lista fechada, site, idioma, parâmetros permitidos). Invariante: nenhum parâmetro com dado pessoal.
- **CartãoDeCompartilhamento** (página, idioma, título, descrição, imagem 1200×630, texto alternativo).
- **BlocoDeDadosEstruturados** (tipo, página, idioma). Invariante: cada afirmação existe no texto visível da página.
- **LinkDeCampanha** (origem, meio, campanha, destino). Convenção em `docs/marketing/medicao.md`.
- **PáginaDeServiço** (nome, problema, quando, passos, perguntas, assunto do e-mail). **Caso** (título, resumo, entregas, links).
- **KitDeImprensa** (textos, fatos, arquivos).

## 6. Segurança e privacidade
- **Dados:** identificador pseudônimo do navegador e eventos de uso (só depois do consentimento); **sem consentimento, sinais de acesso sem cookie com user agent, página de origem e momento**; endereço de rede tratado pelo Google e não armazenado pela ferramenta. Classificação: dado pessoal de baixo risco. Sem dados sensíveis, sem formulário, sem cadastro.
- **Papéis:** proprietário (administrador da propriedade de medição e do Search Console, com verificação em duas etapas). Ninguém mais tem acesso na entrega.
- **Ameaças tratadas:** cookie de medição presente fora do estado concedido (apagado em todo carregamento; teste de rede e de cookies nos estados inicial, recusado e revogado); identificador de ligação entre domínios vazando para um site sem consentimento; script de terceiros ampliando a superfície (CSP com lista fechada, carregamento só após consentimento); vazamento de dado pessoal em parâmetro de evento (lista fechada e teste); marcação estruturada enganosa (verificação de coincidência com o texto); verificação de domínio sequestrada (arquivo ou meta no repositório, sem registro DNS apagável).
- **Auditoria:** mudanças de texto de consentimento, da lista de eventos e da CSP passam por commit e ADR; registro em `docs/sdd-status.md`.
- **Lacuna conhecida:** a escolha fica **só no navegador**, então o site **não guarda prova** de que cada visitante consentiu. É a opção de menor coleta; se a revisão jurídica exigir prova, será preciso rever (ver §7).

## 7. Riscos aceitos pelo proprietário e recomendações
| # | Risco | Tratamento |
|---|---|---|
| R1 | A promessa "sem cookies" some; a nota e a faixa mudam o tom do site | FR-079; faixa no padrão da marca, discreta (NFR-022) |
| R2 | Quem recusa não é medido; pouco tráfego nas primeiras semanas | Aceito (D-1). Os números das **lojas** (App Store Connect, Play Console) e do Search Console não dependem do consentimento e servem de contrapeso |
| R3 | LGPD: base legal, transferência internacional, prova de consentimento | **Recomendado** parecer de advogado de confiança; **não bloqueia** (D-6). O modo básico (nada antes do consentimento) é a escolha mais conservadora |
| R4 | A CSP deixa de ser totalmente `self` | NFR-020: lista fechada, ADR, teste de regressão |
| R5 | Orçamento de JS e desempenho | NFR-021, medidos antes e depois do consentimento |
| R6 | Três semanas até o lançamento e 1 a 2 h por semana | Prioridades M/S/C (§9); o que for S entra se o tempo permitir; plano 90 dias cobre o resto |

## 8. Critérios de aceitação
| ID | Cobre | Critério |
|---|---|---|
| AC-061 | FR-075, FR-076, NFR-019 | Dado o primeiro acesso, com a rede aberta / Quando a página carrega e eu não respondo / Então a faixa aparece na língua da página, há **0 cookies**, as únicas requisições a terceiros são do Google (lista do ADR) e todas com consentimento negado, e o conteúdo está inteiro |
| AC-062 | FR-075, FR-078, NFR-019, NFR-020 | Dado que cliquei em Aceitar / Quando a página recarrega e eu navego / Então só há requisições aos domínios do Google da lista do ADR, os cookies de medição aparecem **só no endereço do próprio site**, os eventos da lista de FR-078 chegam à ferramenta de medição e nenhum evento traz dado pessoal |
| AC-063 | FR-076, FR-077, NFR-019 | Dado que cliquei em Recusar / Quando recarrego e navego por todas as páginas / Então continuo com **0 cookies**, só há requisições do Google com consentimento negado e a faixa não volta (enquanto a versão do texto for a mesma) |
| AC-064 | FR-077 | Dado que aceitei antes / Quando uso "Preferências de privacidade" no rodapé e escolho recusar / Então `analytics_storage` passa a negado, os cookies de medição são removidos (mesmo domínio e caminho de quando foram gravados) e a escolha passa a valer em todas as páginas do site |
| AC-065 | FR-076, NFR-022 | Dado só o teclado e um leitor de tela / Quando alcanço a faixa e as preferências / Então vejo o foco, ouço o nome e o estado, aceitar e recusar têm o mesmo destaque e tamanho (≥ 44 px) e nada prende o foco |
| AC-066 | FR-079, FR-076 | Dadas as notas de privacidade de Tech e Games e a faixa, nos três idiomas / Quando leio / Então dizem o que é medido, por quê, quem recebe, por quanto tempo, a base legal, como recusar e revogar, o uso do e-mail e o registro de hospedagem, **e que sinais sem cookie chegam ao Google mesmo ao recusar** |
| AC-067 | FR-078 | Dados os 10 eventos da lista, depois de aceitar / Quando executo cada ação / Então cada evento aparece uma vez, com site e idioma, e o clique no e-mail registra o serviço sem registrar endereço algum |
| AC-068 | FR-081 | Dada a propriedade de medição / Quando confiro a configuração / Então retenção, sinais de publicidade e personalização, compartilhamento e acesso estão como a especificação diz, registrados em ADR |
| AC-069 | FR-082, FR-099 | Dado um link com UTM (por exemplo, QR) / Quando abro e aceito / Então a origem, o meio e a campanha aparecem no relatório |
| AC-070 | FR-083 | Dado o `robots.txt` de cada domínio / Quando o abro / Então existe, aponta o sitemap e, com o modo de avaliação ligado, o conteúdo segue `noindex` |
| AC-071 | FR-084, NFR-025 | Dadas todas as páginas indexáveis / Quando rodo `npm run verify` / Então título e descrição são únicos e dentro dos limites, há um `<h1>`, `canonical` e `hreflang` recíproco |
| AC-072 | FR-085 | Dado cada página / Quando colo o link no teste de cartão de uma rede e em um mensageiro / Então aparecem título, descrição e a imagem 1200×630 certos para o idioma |
| AC-073 | FR-086, NFR-025 | Dada cada marcação estruturada / Quando valido no **validador de marcação do Schema.org** e no teste de resultados enriquecidos do Google / Então é válida, cada afirmação existe no texto visível da página e **não há nota nem avaliação inventada**. O resultado enriquecido de aplicativo só é exigido depois que existirem avaliações reais nas lojas |
| AC-074 | FR-087 | Dados os dois domínios / Quando abro o Search Console / Então ambos estão verificados, com sitemaps enviados, sem usar DNS |
| AC-075 | FR-089 | Dadas as quatro páginas de serviço em 3 idiomas / Quando leio / Então cada uma tem problema, quando, passos, perguntas e e-mail com assunto, sem jargão sem explicação (verificação de termos) |
| AC-076 | FR-090 | Dado `/casos/picoorb/` / Quando leio / Então só afirma o que está verificado, tem links para o jogo e segue o modelo reutilizável |
| AC-077 | FR-091 | Dada a lista de prontidão / Quando todos os itens estão marcados e o proprietário dá o "go" / Então o `noindex` sai em uma mudança só e o sitemap contém as URLs indexáveis |
| AC-078 | FR-092 | Dado o jogo ainda não publicado / Quando abro a página / Então vejo "Em breve" com a data como texto; **e** depois de publicado, vejo botões de loja que levam à ficha certa |
| AC-079 | FR-093 | Dada a página Baixar / Quando abro em iPhone, Android e computador, com e sem JavaScript / Então os dois botões funcionam, a loja do aparelho vem destacada com JavaScript e o QR leva a ela com UTM |
| AC-080 | FR-094 | Dado o vídeo (se houver) / Quando abro a página / Então nada toca sozinho, não há requisição a terceiros, há legenda e o peso inicial não aumenta mais que o cartaz |
| AC-081 | FR-095 | Dado o kit de imprensa / Quando baixo os arquivos / Então textos, fatos e imagens estão nos três idiomas e os arquivos abrem |
| AC-082 | FR-097 a FR-099 | Dados os três documentos de plano / Quando o proprietário revisa / Então cada um contém os itens listados na especificação, metas numéricas propostas e a cadência em 1 a 2 h por semana |
| AC-083 | NFR-021, NFR-023 | Dado o Lighthouse móvel nas páginas-chave / Quando rodo antes e depois de aceitar / Então desempenho ≥ **90** nos dois estados, CLS ≤ 0,1, LCP ≤ 2,5 s, JavaScript próprio ≤ 20 KB comprimidos e terceiros dentro do orçamento fixado na primeira entrega |
| AC-084 | NFR-020 | Dada a CSP de cada site / Quando a verifico / Então não há `unsafe-inline` nem `unsafe-eval`, toda origem externa está na lista do ADR, e um site **sem** medição configurada continua com a CSP só do próprio domínio |
| AC-085 | NFR-027 | Dado que aceitei numa versão antiga do texto / Quando o texto muda de forma material / Então a faixa volta a perguntar |
| AC-086 | NFR-026 | Dado um novo caso ou serviço / Quando o adiciono / Então só crio arquivos de conteúdo nos três idiomas e o build, a verificação e a publicação passam |
| AC-087 | NFR-024 | Dada qualquer entrega desta especificação / Quando rodo a verificação de paridade / Então os três idiomas estão completos |
| AC-088 (5.1) | FR-075, NFR-019 | Dado o estado inicial, recusado ou revogado / Quando inspeciono o site e as requisições ao Google / Então `document.cookie` não tem cookie de medição, nenhuma resposta grava cookie no domínio do site, todas as requisições de coleta trazem o estado de consentimento negado e não há requisição a endereço fora da lista do ADR |
| AC-089 (5.1) | FR-077, FR-080, NFR-019 | Dado que aceitei em `games.marcic.tech` / Quando abro `marcic.tech` e recuso (ou não respondo) / Então `marcic.tech` tem 0 cookies de medição; e se eu aceitar nos dois, a visita aparece como a mesma jornada no relatório (ligação entre domínios) |
| AC-090 (5.1) | FR-079, FR-100 | Dada uma publicação / Quando a medição está configurada / Então a faixa, as preferências, a nota de privacidade **aprovada** do site e a CSP da medição existem **na mesma publicação**; a verificação do build **falha** se faltar qualquer um |
| AC-091 (5.1) | FR-100 | Dado o modo de avaliação / Quando abro os sites / Então a medição usa a propriedade de avaliação; depois do T-91 usa a de produção, e sem identificador configurado nenhum script do Google carrega e a faixa não aparece |
| AC-092 (5.1) | FR-077, NFR-019, NFR-027 | Dado que aceitei e depois a escolha venceu ou a versão do texto mudou / Quando recarrego / Então a faixa volta **e os cookies de medição existentes são apagados** antes de qualquer resposta |
| AC-093 (5.1) | FR-080, NFR-019 | Dado que aceitei em um site e abro o outro sem ter aceitado / Quando a página abre / Então o parâmetro de ligação entre domínios é removido da URL e **não** aparece em nenhuma requisição de coleta do segundo site; e `url_passthrough` não é usado |
| AC-094 (5.1) | FR-078, NFR-019 | Dadas as requisições de coleta reais / Quando as inspeciono / Então os nomes de evento são só os da lista de FR-078 (nenhum automático de "medição aprimorada"), e a URL da página e a origem de navegação enviadas contêm só origem, caminho e parâmetros `utm_*` |
| AC-095 (5.1) | NFR-020 | Dado o **Google real** (não bloqueado) em Chrome headless, nos estados inicial, recusado e aceito / Quando carrego as páginas-chave antes de publicar / Então **não há violação de CSP** e os sinais chegam; é **portão de publicação**, não só verificação semanal |

## 9. Priorização e prazo
- **Must (precisa estar pronto antes do congelamento de 2027-01-04) (5.1):** tudo o que a especificação descreve, nesta **ordem de entrega**: (1) **página do PicoOrb como landing**: FR-092, FR-093, FR-094, FR-095, FR-096, FR-085 e FR-086 da página; (2) **medição e consentimento**: FR-075 a FR-082, FR-100 e os NFR de privacidade e segurança; (3) **base de SEO** das duas marcas: FR-083 a FR-088 e FR-091; (4) **páginas da Tech**: FR-089 e FR-090; (5) **planos**: FR-097 a FR-099 (o do PicoOrb primeiro).
- **Should:** nenhum item. O que for cortado por falta de tempo é **decisão do proprietário**, e eu aviso antes, não depois.
- **Could:** blog, páginas por cidade, casos adicionais, newsletter.
- O lançamento do PicoOrb (2027-01-08) não depende dos Should; a **indexação** (FR-091) depende dos Must de SEO e de consentimento.

## 10. Rastreabilidade
| Requisito | Critérios |
|---|---|
| FR-075 | AC-061, AC-062 |
| FR-076 | AC-061, AC-063, AC-065 |
| FR-077 | AC-063, AC-064, AC-092 |
| FR-078 | AC-062, AC-067, AC-094 |
| FR-079 | AC-066, AC-090 |
| FR-080 | AC-062, AC-089, AC-093 |
| FR-081 | AC-068 |
| FR-100 | AC-090, AC-091 |
| FR-082 | AC-069 |
| FR-083 | AC-070 |
| FR-084 | AC-071 |
| FR-085 | AC-072 |
| FR-086 | AC-073 |
| FR-087 | AC-074 |
| FR-088 | AC-071, AC-083 |
| FR-089 | AC-075 |
| FR-090 | AC-076 |
| FR-091 | AC-077 |
| FR-092 | AC-078 |
| FR-093 | AC-079 |
| FR-094 | AC-080 |
| FR-095 | AC-081 |
| FR-096 | AC-071 |
| FR-097 a FR-099 | AC-082, AC-069 |
| NFR-019 | AC-061, AC-062, AC-063, AC-088, AC-089, AC-092, AC-093, AC-094 |
| NFR-020 | AC-062, AC-084, AC-095 |
| NFR-021 | AC-083 |
| NFR-022 | AC-065 |
| NFR-023 | AC-083 |
| NFR-024 | AC-087 |
| NFR-025 | AC-071, AC-073 |
| NFR-026 | AC-086 |
| NFR-027 | AC-085, AC-092 |

## 11. Perguntas abertas (não bloqueiam a arquitetura; a especificação usa a suposição indicada)
| # | Pergunta | Suposição adotada |
|---|---|---|
| 1 | Cliente-alvo da Tech (porte, segmento, região) | Pequenas e médias empresas do Brasil, sem recorte de cidade; ajusto o plano de captação quando você responder |
| 2 | Perfis de redes existentes | Nenhum; o plano propõe LinkedIn para a Tech e um canal de vídeo curto para o jogo |
| 3 | Quando as lojas publicam o PicoOrb e se há vídeo e textos de loja | Antes de 2027-01-08; até lá "Em breve"; sem vídeo, FR-094 fica de fora |
| 4 | Metas numéricas (90 dias, 30 dias) | O plano propõe números; você ajusta |
| 5 | ~~Modo básico ou avançado~~ | **Resolvida (5.1): modo avançado**, por decisão do proprietário. As consequências estão no ADR-0009 |
| 6 | Visão unificada das duas marcas (FR-080) | Duas fontes de dados na mesma propriedade, se a arquitetura permitir sem aumentar a coleta |
| 7 | Quem faz a revisão jurídica e quando | Recomendada, sem bloquear |
| 8 | Idiomas no SEO | pt-BR como foco de busca na Tech; en e es como tradução; no Games os três com peso igual |

## Revisão 2026-12-17: contato por WhatsApp (pedido do proprietário)
- **Muda um requisito aprovado** ("contato só por e-mail"): o contato comercial passa a ser por **WhatsApp** (+55 11 97434-4993, `https://wa.me/5511974344993`). O e-mail fica apenas nas páginas legais, de suporte e de privacidade.
- Botões "Fale com a gente", "Chamar no WhatsApp" (bloco de contato), rodapé e kit de imprensa abrem a conversa com **mensagem inicial já escrita** no idioma da página (genérica; por serviço, com o campo `subject` do conteúdo; "Marcic Games" na Games). Textos aprovados pelo proprietário em 2026-12-17. A mensagem só viaja na URL de quem clica.
- Evento `contact_email_click` → **`contact_click`** (parâmetros `service` e `channel`, lista fechada de `events.js`). A mensagem não entra em nenhum parâmetro.
- Consequência aceita pelo proprietário: o **número fica público** no HTML e no repositório público.
