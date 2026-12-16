# Discovery — Marcic Tech (site geral) e Marcic Games (site do estúdio)

Data: 2026-12-16 · Fase: 1 (Discovery) · Status: **Aprovado em 2026-12-16 (rev. 4); revisado em 2026-12-16 (rev. 5) por decisão do usuário: nada do jogo fica em `marcic.tech`** · Base: [auditoria](../audit/2026-12-16-audit.md), [visual-qa](../design/visual-qa.md), [design system extraído](../design/design-system-extract-2026-12-16.md), decisões em [sdd-status](../sdd-status.md).

## 1. Problema e por que agora
O único site existente (`marcic.tech`) apresenta a **Marcic Games** e o jogo PicoOrb. O usuário decidiu que `marcic.tech` deve ser o site da **Marcic Tech** (empresa/marca geral) e que a **Marcic Games** (estúdio de games em criação, com mais jogos previstos) terá site próprio. Hoje não existe site da Marcic Tech, nem a identidade, o conteúdo ou a estrutura para separar os dois. O PicoOrb está em fase de lançamento e depende de URLs estáveis (política de privacidade, suporte, `app-ads.txt`), então a separação precisa ser feita sem quebrar essas páginas.

## 2. Objetivos e métricas
**Objetivos (respostas do usuário):**
1. **Marcic Tech:** institucional e de credibilidade, e também captação de clientes. A empresa (CNPJ ativo desde 2014) é ao mesmo tempo guarda-chuva de produtos próprios (incluindo a Marcic Games) e prestadora de serviços: **desenvolvimento de aplicativos, sites e plataformas** e **consultoria de migração de sistemas legados para tecnologias modernas**. O texto precisa ser escrito **para público não técnico**. Casos e credenciais ficam para depois (o usuário ainda vai levantá-los).
2. **Marcic Games:** no lançamento, presença do PicoOrb e contato; já com estrutura de portfólio para os próximos jogos. Novidades/blog e press kit são desejáveis, mas ficam como candidatos a fase posterior.
3. **Relação visual:** família com base comum, esclarecida em 2026-12-16 na entrevista de design: **código comum** (nomes de tokens, componentes e regras de acessibilidade), **visual independente** (tipografia, cor e formas próprias) e **mesma voz humana** nos dois sites. A identidade da Marcic Games é própria do estúdio e separada do orbe do PicoOrb. Ver [brand-brief](../design/brand-brief.md).

**Métricas propostas (a validar; não há linha de base de tráfego nem de contatos):**
| Métrica | Alvo proposto |
|---|---|
| Acessibilidade | WCAG 2.2 AA, 0 defeitos críticos no `/visual-qa`, nota ponderada ≥ 4,0 |
| URLs legadas do PicoOrb | 0 links quebrados; política, suporte e `app-ads.txt` continuam acessíveis em `marcic.tech` |
| Contato (Tech) | Nº de mensagens/semana pelo canal de contato (meta a definir quando houver linha de base) |
| Custo de infraestrutura | R$ 0 recorrente de hospedagem (só o domínio, que já existe) |
| Peso/velocidade | Páginas leves, sem JS obrigatório (referência atual: ~35 KB no total) |

## 3. Personas e jobs-to-be-done (hipóteses a validar)
| Persona | Site | Precisa de |
|---|---|---|
| **Dono ou gestor de empresa, sem formação técnica**, que precisa de app, site, plataforma ou de tirar um sistema antigo do lugar | Tech | Entender em linguagem simples o que é feito e que problema resolve, sentir confiança e entrar em contato com facilidade (casos reais virão depois) |
| **Parceiro, recrutador, par técnico** | Tech | Quem está por trás, produtos e links (perfil profissional) |
| **Jogador casual** (13+, mobile) | Games | Entender o jogo, ver capturas, baixar nas lojas |
| **Jogador com dúvida ou denúncia** | Games / URLs legadas | Suporte, exclusão de conta e dados, denúncia de apelido ofensivo, em en/pt/es |
| **Revisor de loja e crawler do AdMob** (não humanos) | Tech (hoje) | Política de privacidade, suporte e `app-ads.txt` estáveis e acessíveis |
| **Imprensa/criador de conteúdo** (futuro) | Games | Press kit, capturas, contato (candidato a fase posterior) |

## 4. Jornadas principais
- **J1 (Tech):** chega ao `marcic.tech` → entende o que a Marcic Tech faz → vê produtos e/ou serviços → entra em contato.
- **J2 (Tech → Games):** da Marcic Tech chega à Marcic Games para conhecer os jogos.
- **J3 (Games):** chega ao `games.marcic.tech` → vê o PicoOrb → vai para a loja (App Store/Google Play, hoje "em breve").
- **J4 (Suporte/legal):** do app ou da loja chega a `marcic.tech/picoorb/support/` ou `/privacy/` → escolhe o idioma → resolve a dúvida ou envia o e-mail.
- **J5 (Revisão de loja/AdMob):** o revisor ou crawler abre política, suporte e `app-ads.txt` → todos respondem.

## 5. Escopo
**Dentro (esta iniciativa):**
- Site da **Marcic Tech** em `marcic.tech`: posicionamento institucional, os quatro serviços (aplicativos, sites, plataformas, migração de sistemas legados) em linguagem para não técnicos, produtos (com acesso à Marcic Games), contato. **Sem seção de casos por enquanto** (sem inventar conteúdo).
- **Três idiomas** nos dois sites: pt-BR (principal), inglês e espanhol, com seletor e/ou mecanismo automático.
- **Criação da identidade visual** das duas marcas, a partir de uma entrevista de design com o usuário (fase de direção visual).
- Site da **Marcic Games** em `games.marcic.tech`: página do estúdio, página do PicoOrb (com selos de loja e capturas quando existirem), estrutura para novos jogos, contato.
- Base visual comum (tokens/componentes) com variação por marca.
- **Migração do conteúdo do PicoOrb** (página, política, suporte) para `games.marcic.tech`, com URLs antigas de `marcic.tech` mantidas só como **compatibilidade** para o app já distribuído (rev. 5; antes: manter tudo em `marcic.tech`).
- Correção dos defeitos já conhecidos nos componentes que serão reaproveitados (contraste do tema claro, navegação de idioma etc.), quando entrarem no plano.

**Fora (por ora):** novo app ou backend; formulários com envio server-side; analytics; loja; contas de usuário; ~~migração das URLs legais do PicoOrb para `games.marcic.tech`~~ (agora **dentro do escopo**, rev. 5).

**Depois (candidatos):** novidades/blog, press kit, portfólio ampliado, retirada das URLs de compatibilidade do PicoOrb (quando as versões antigas do app saírem de uso), domínio próprio para a Marcic Games se a marca crescer.

## 6. Restrições
- **Custo:** zero de infraestrutura inicial; GitHub Pages já em uso (estático, sem build). O domínio `marcic.tech` já existe (DNS na Squarespace Domains: 4 registros A, CNAME `www`, TXT de verificação do GitHub e registros de e-mail que não podem ser tocados). Um subdomínio não tem custo extra.
- **Equipe:** aparentemente uma pessoa (inferência).
- **Acessibilidade:** WCAG 2.2 AA, responsivo de 320 a 1920px.
- **Privacidade e legal:** LGPD e GDPR para a política do PicoOrb; público 13+ (classificação etária da App Store).
- **Idiomas:** pt-BR principal; inglês e espanhol secundários, com seletor ou mecanismo automático. Hoje o site está em inglês (base) e só a política e o suporte têm os três idiomas.
- **Técnica (fato):** GitHub Pages não faz redirecionamento de servidor nem cabeçalhos HTTP próprios; cada repositório publica um domínio. Detecção automática de idioma só é possível no navegador (JS) ou por convenção de URL.
- **Imagens (decidido em 2026-12-16):** os sites vão precisar de imagens (logos, capturas), e o **GitHub não é o lugar para armazená-las**. O armazenamento fica para o `/architect` (ADR, com alternativas, custo zero ou muito baixo e saída fácil). Até lá, o design deve funcionar sem imagens pesadas (SVG/CSS) onde possível.
- **Prazo (decidido em 2026-12-16):** o site da **Marcic Tech deve estar no ar antes de 2027-01-08**, data do lançamento do PicoOrb na App Store (fato do projeto do jogo: publicação da pré-venda até 2027-01-06; vínculo AdMob e `app-ads.txt` em `https://marcic.tech/app-ads.txt` na mesma janela). Faltam ~3 semanas, e ainda não existe identidade visual; o escopo do primeiro lançamento precisa ser enxuto (ver §5).

### 6.1 Restrições herdadas do app (verificadas no código do jogo)
> **Revisão 5 (2026-12-16):** o usuário decidiu que nada do jogo fica em `marcic.tech`. Consequência: o conteúdo canônico vai para `games.marcic.tech`, mas as URLs abaixo **continuam existindo em `marcic.tech` como compatibilidade** (o app já distribuído não muda), levando ao novo endereço. As lojas e o AdMob serão atualizados pelo proprietário depois da verificação do novo endereço.
O jogo (`projects/games/tap_the_dot`) já tem **links embutidos no app**, que não podem ser mudados em builds já distribuídas:
- `https://marcic.tech/picoorb/privacy/#en`, `#pt`, `#es`
- `https://marcic.tech/picoorb/support/#en`, `#pt`, `#es`
(`lib/domain/services/external_link_opener.dart`, testes em `test/ui/profile_legal_links_test.dart`). Portanto: **os caminhos e as âncoras de idioma `#en/#pt/#es` dessas duas páginas precisam continuar funcionando**, mesmo que o novo site tenha outro mecanismo de idioma. O suporte também está registrado em `marcic.tech/picoorb/support/` na ficha de loja, e o `app-ads.txt` fica em `marcic.tech`. O próprio projeto do jogo já previa que o site do estúdio "substitui este mantendo as URLs". Para que o app deixe de depender de URLs fixas, foi aberta a issue [gitcarlosandrade/tap_the_dot#258](https://github.com/gitcarlosandrade/tap_the_dot/issues/258) (prioridade P1, próxima release: links do app vindos do backend). **Isso não ajuda as builds já distribuídas**, que seguem com as URLs atuais; a restrição acima vale até que as versões antigas saiam de uso.

## 7. Dados e sensibilidade
O site não coleta nem armazena dados: sem formulários, cookies, JS ou analytics; contato por `mailto:` com `carlos@marcic.tech` (e-mail confirmado pelo usuário como o canal de contato). Conteúdo sensível: a política de privacidade do PicoOrb (jurídico). O controlador de dados é a **Marcic Tech** (CNPJ ativo desde 2014), mas a política publicada ainda diz "Marcic Games", então o texto precisa ser corrigido. Se surgir formulário de contato ou analytics, passa a haver tratamento de dados pessoais e o site precisaria de sua própria política (fora do escopo atual).

## 8. Integrações e dependências externas
- **GitHub Pages** (hospedagem) e **DNS** na Squarespace Domains: o subdomínio `games` exigirá um registro `CNAME` apontando para o GitHub Pages do novo repositório (inferência; confirmar no `/architect`).
- **App Store, Google Play, AdMob:** o PicoOrb já está cadastrado (confirmado pelo usuário) e aponta para as URLs do PicoOrb e para o `app-ads.txt` em `marcic.tech`.
- **O app PicoOrb** abre as URLs da §6.1 diretamente.
- Pesquisa sobre o AdMob (ver §12): o crawler monta a URL do `app-ads.txt` a partir do **domínio de desenvolvedor cadastrado na loja** e, segundo a documentação, olha no máximo um nível de subdomínio acima. Confirmar antes de qualquer troca do endereço do desenvolvedor.

## 9. Riscos
| # | Risco | Prob./Impacto |
|---|---|---|
| R1 | Mudar caminhos, âncoras (`#en/#pt/#es`) ou conteúdo de `marcic.tech/picoorb/*` ou do `app-ads.txt` quebra os links **embutidos no app** (que não dá para corrigir nas builds já distribuídas), a ficha das lojas e a verificação de anúncios, a ~3 semanas do lançamento | Média / **Alto** |
| R2 | A política de privacidade e os rodapés ainda dizem "Marcic Games" como desenvolvedor e controlador; o correto é **Marcic Tech**. Alterar um texto jurídico exige cuidado e revisão do proprietário; além disso a data "última atualização" e a coerência com as lojas (Data Safety / Nutrition Labels) precisam acompanhar | Alta / Médio |
| R3 | Conteúdo dos serviços da Marcic Tech precisa ser escrito para não técnicos e sem casos reais por enquanto; risco de texto genérico ou de afirmações não comprovadas | Alta / Médio |
| R4 | Dois repositórios/sites divergem (CSS e componentes duplicados) sem um mecanismo de base comum | Média / Médio |
| R5 | Disponibilidade e direitos do nome "Marcic Games" (marca, loja) não foram verificados; "Marcic Tech" existe como CNPJ, mas não há registro de marca conhecido | Baixa–média / Alto |
| R6 | E-mail único (`carlos@marcic.tech`) para serviços comerciais, suporte do jogo e denúncias de apelido: mistura de assuntos e risco de spam | Média / Baixo |
| R7 | Defeitos já conhecidos (contraste do tema claro etc.) seriam copiados para os novos sites se não forem tratados antes | Alta / Médio |
| R8 | Três idiomas em dois sites triplicam o conteúdo e o custo de manutenção; a tradução de textos comerciais para não técnicos exige revisão | Alta / Médio |
| R9 | Prazo curto (**dois sites** antes de 2027-01-08, ~3 semanas) para sites novos, trilíngues, sem identidade visual e sem imagens; risco de entregar tudo apressado ou de comprometer o que o app e as lojas já usam | Alta / Alto |
| R10 | Redes sociais: o perfil existe, mas nunca foi usado nem "aquecido"; linkar um perfil vazio no rodapé enfraquece a credibilidade | Média / Baixo |

## 10. Pressupostos (a validar) vs. fatos
**Fatos (verificados ou ditos pelo usuário):** o site atual é estático e pequeno; `app-ads.txt` e as páginas do PicoOrb estão em `marcic.tech`; o app embute as URLs da §6.1; o PicoOrb já está cadastrado nas lojas e no AdMob, com lançamento planejado em 2027-01-08; a **entidade legal é a Marcic Tech (CNPJ ativo desde 2014)**; a Marcic Tech oferece apps, sites, plataformas e consultoria de migração de sistemas legados; casos virão depois; idiomas pt-BR (principal), en e es; contato `carlos@marcic.tech`; decisão de `games.marcic.tech`; **não existe identidade visual** e o usuário pediu que eu a crie, com entrevista; identidade em família de base comum; PicoOrb é o único jogo hoje.

**Decisões de 2026-12-16 (usuário):** a política passa a citar **"Marcic Tech, estúdio Marcic Games"**; imagens fora do GitHub (armazenamento a decidir no `/architect`); site da Marcic Tech no ar **antes de 2027-01-08**; contato apenas `carlos@marcic.tech` por enquanto; a cópia antiga em `projects/marcic-site` deve ser ignorada; **CNPJ e rede social no rodapé**: o CNPJ entra numa etapa posterior; a rede social depende de uma consultoria à parte (outra sessão) para ativar o perfil, e não será linkada vazia.

**Pressupostos:** (P1) um repositório separado para `games.marcic.tech`; (P2) a Marcic Games mantém o orbe neon como ponto de partida, mas sem compromisso: a identidade será criada na fase própria; (P3) o público da Marcic Tech é de empresas brasileiras, com tradução para en e es (a confirmar); (P4) uma única pessoa mantém tudo; (P5) a detecção automática de idioma pode ser feita no navegador sem cookies, com seletor visível sempre.

**UX (para `/visual-direction`):** Tech para não técnicos (linguagem simples, confiança, clareza); Games para jogadores casuais (vibrante, divertido); mobile primeiro; referências e concorrentes serão pesquisados e a entrevista de design acontecerá nessa fase.

## 11. Perguntas abertas
**Respondidas nesta revisão:** serviços da Marcic Tech; entidade legal; situação das lojas; idiomas; e-mail de contato; inexistência de identidade visual (e quem a cria).

**Resolvidas em 2026-12-16 (rev. 3):** exibir CNPJ e rede social no rodapé (CNPJ numa etapa posterior; rede social após a consultoria sobre o perfil); texto da política "Marcic Tech, estúdio Marcic Games"; imagens fora do GitHub; Marcic Tech no ar antes de 2027-01-08; e-mail só `carlos@marcic.tech`.

**Resolvidas em rev. 4 (2026-12-16):** o **site da Marcic Games também** precisa estar no ar antes de 2027-01-08 (os dois sites); o **Android será lançado junto com o iOS**; a rede social deve estar **pronta o quanto antes** (o usuário informará qual).

**Ainda abertas (não bloqueiam a próxima fase):**
1. **Qual rede social** é o perfil existente (a ser informado pelo usuário, pronto ASAP); o rodapé reserva o espaço e só linka quando houver publicações.
2. **Razão social e número do CNPJ** (a informar depois; etapa posterior).
3. **Casos (prova social):** quando existirem, o formato (descrição do projeto, depoimento, logo do cliente) e a confidencialidade; fora do primeiro lançamento.
4. **Site de desenvolvedor registrado na ficha das lojas** (App Store e Google Play), para decidir se algo precisa mudar no lançamento.
5. **Armazenamento de imagens:** decisão do `/architect` (custo zero ou baixo, saída fácil).
6. **Marca:** restrições de cores, nomes ou símbolos (a entrevista de design cobre isso).

## 12. Pesquisa e fontes
- Documentação do AdMob sobre o rastreamento do `app-ads.txt` (nome do host, nível de subdomínio, raiz): [Authorized Sellers for Apps (app-ads.txt)](https://developers.google.com/admob/android/next-gen/app-ads) e [central de ajuda do AdMob](https://support.google.com/admob/answer/9363762). Pesquisa superficial (não conferi a especificação do IAB); tratar como indício.
- Projeto do jogo (leitura apenas, sem alterações): `projects/games/tap_the_dot` — `lib/domain/services/external_link_opener.dart`, `test/ui/profile_legal_links_test.dart`, `specs/sdd-status.md` (2026-12-10: site do estúdio e DNS), `specs/plans/2026-12-15-pre-venda-app-store.md` (pré-venda e `app-ads.txt`), `specs/operations/store-listing-kit.md` (URL de suporte).
- Issue criada no repositório do jogo: [tap_the_dot#258](https://github.com/gitcarlosandrade/tap_the_dot/issues/258).
- Nenhuma pesquisa de concorrentes ou referências visuais foi feita nesta fase (fica para `/visual-direction`).

## 13. Semente de glossário
**Marcic Tech:** empresa/marca geral e site de `marcic.tech`. **Marcic Games:** estúdio de jogos, site em `games.marcic.tech` (decidido). **PicoOrb:** jogo mobile de arcade neon (iOS/Android), único título hoje. **URLs legadas do PicoOrb:** `/picoorb/`, `/picoorb/privacy/`, `/picoorb/support/` e `/app-ads.txt` em `marcic.tech`. **Base comum:** tokens e componentes compartilhados entre os dois sites. **Controlador de dados:** entidade responsável pelo tratamento de dados na política de privacidade.
