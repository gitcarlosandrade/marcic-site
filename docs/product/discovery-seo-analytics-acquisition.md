# Discovery: SEO, Analytics e captação de clientes (Marcic Tech e Marcic Games)

- Data: 2026-12-16 · Fase: 1 (Discovery) · Status: **aguardando aprovação** · Escopo novo, depois da implementação da nova identidade (plano rev. 3, R-02 a R-12, concluída e publicada em avaliação).
- Origem: pedido do proprietário em 2026-12-16 ("trabalho profundo de SEO, Analytics e um plano de captação de clientes") e as respostas desta rodada.
- Este documento **não decide solução**. Ele separa fatos, decisões já tomadas, suposições e perguntas, e levanta os conflitos com a especificação aprovada **antes** de qualquer trabalho.

## 1. Problema e por que agora
Os dois sites estão no ar em modo de avaliação (`noindex`), então hoje **não existem para os buscadores e ninguém mede nada**. O PicoOrb lança em **2027-01-08** (iOS e Android) e a Marcic Tech não tem fluxo de clientes novos. Sem SEO, medição e um plano de captação, o site é bonito e invisível. T-91 (tirar o `noindex`) fica **depois deste discovery**, por decisão do proprietário.

## 2. Decisões do proprietário (2026-12-16)
| Tema | Resposta |
|---|---|
| Tech: situação atual e meta | "Quase nada ainda; quero começar do zero": sem fluxo de clientes novos; o site precisa ser achado e provar credibilidade |
| Games: verba de divulgação | **Nada, só orgânico** |
| Analytics | **Analytics completo com consentimento** (ver conflitos §6: exige revisar a especificação, a CSP e a nota de privacidade) |
| Capacidade de conteúdo | **1 a 2 horas por semana**, depois do lançamento (uma frente de cada vez) |
| Foto do fundador | Não haverá |
| Conteúdo atual | Aprovado (homes, PicoOrb e textos legais travados) |

## 3. Fatos (verificados no código e no ar em 2026-12-16)
**SEO técnico hoje**
- Presentes: `<title>` e meta description por página, `canonical`, `hreflang` (pt-BR, en, es, x-default), `sitemap-index.xml` e `sitemap-0.xml` nos dois sites, `lang` correto, HTML válido, Lighthouse 99 a 100 (desempenho) e 100 (acessibilidade), CLS 0.
- **Ausentes:** `robots.txt`; Open Graph e Twitter Cards; imagem de compartilhamento; dados estruturados (JSON-LD, 0 nas três páginas conferidas); páginas de conteúdo além de uma home por idioma (Tech) e home mais página do jogo (Games); links das lojas (o jogo ainda não está publicado); nenhuma medição.
- Todas as páginas saem com `noindex, nofollow` até T-91; o modo de avaliação expira sozinho em 2027-01-03.
- A Tech tem uma página só (home com serviços, caso, quem somos, contato). Os quatro serviços não têm página própria; não há artigos nem casos além do PicoOrb.
- A página do PicoOrb é informativa (hero com duelo, sete chefes, descrição, capturas, links legais). **Falta ação de conversão** (botões das lojas, QR code para o celular, vídeo), imagem de compartilhamento e dados estruturados.

**Medição e privacidade hoje**
- 0 cookies e 0 requisições a terceiros no primeiro carregamento (NFR-007, AC-017); "nenhuma coleta de dados do visitante" (NFR-008); nota de privacidade da Tech diz "não usa cookies nem ferramentas de análise" (FR-027, AC-027, texto aprovado e publicado).
- CSP por `<meta>`: `default-src 'self'; script-src 'self'; …` (sem inline, sem origens externas). Qualquer script de terceiros exige alterar a CSP.
- Hospedagem: GitHub Pages. Não há logs de servidor acessíveis ao proprietário.
- Textos legais do PicoOrb (privacidade e suporte, 3 idiomas) travados por hash em `legal.lock.json`; falam do **app**, não do site. O que cobrir sobre o site fica na nota de privacidade da Tech (arquivo de conteúdo).

**Contexto externo (pesquisado)**
- O [guia orientativo da ANPD sobre cookies](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/processo-guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf) (2022) classifica cookies por finalidade (analíticos, funcionais, publicidade) e examina consentimento e legítimo interesse. Resumos de escritórios ([Machado Meyer](https://www.machadomeyer.com.br/inteligencia-juridica/direito-digital-e-protecao-de-dados/anpd-divulga-novo-guia-com-orientacoes-sobre-cookies), [Mattos Filho](https://www.mattosfilho.com.br/unico/anpd-guia-cookies-protecao-dados/)) apontam o legítimo interesse como base possível para cookies analíticos em certos contextos, mas **isto não é parecer jurídico** e não confirmei atualizações posteriores a 2022. Precisa de revisão por pessoa habilitada antes de decidir "com ou sem banner".
- O [modo de consentimento do Google](https://support.google.com/analytics/answer/9976101) tem dois modos: no básico as tags só carregam após o visitante responder; no avançado elas carregam já na abertura e, com consentimento negado, enviam sinais sem cookie. A própria documentação do Google tem trechos que se contradizem sobre o comportamento padrão; conferir a versão atual antes de implementar.
- O [Google](https://developers.google.com/search/docs/appearance/structured-data/software-app) só mostra resultado enriquecido de app se o marcador combinar `VideoGame` com `MobileApplication` ou outro tipo, e não garante a exibição.
- Sem verba de anúncios, instalações do PicoOrb dependem de busca na loja, comunidades, vídeo curto, imprensa de nicho e do boca a boca; **não há dados do jogo para estimar volume** (suposição, §8).

## 4. Metas e métricas (propostas, a confirmar)
| Marca | Meta | Métrica candidata | Observação |
|---|---|---|---|
| Tech | Receber pedidos de conversa de empresas que não conhecem a Marcic | Mensagens por e-mail com o assunto dos botões ("Quero conversar sobre…"); cliques em `mailto:` | O contato é só e-mail (sem formulário); "lead" = e-mail recebido. Cliques são indício, não resultado |
| Tech | Ser achada | Impressões e cliques no Google Search Console, posição média por consulta | Só existem depois do T-91 |
| Games | Instalações do PicoOrb | Instalações e conversão da página da loja (App Store Connect e Play Console); cliques nos botões das lojas | A loja mede melhor que o site |
| Games | Descoberta do estúdio | Visitas à página do PicoOrb vindas de redes, vídeos e imprensa | Exige UTM nos links de divulgação |
Metas numéricas **não definidas** (pergunta aberta §9).

## 5. Pessoas e jornadas
- **Tech:** dono ou gerente de pequena e média empresa brasileira, **não técnico**, com um problema concreto (planilha demais, sistema antigo, site velho, quer um aplicativo). Pesquisa em português, chega por indicação, busca ou rede profissional, e quer entender rápido "o que vocês resolvem" antes de escrever. (Suposição validada na descoberta anterior; não há dados novos.)
- **Games:** jogador casual de celular que gosta de reflexo e jogos rápidos, no Brasil primeiro e depois em inglês e espanhol; chega por vídeo curto, comunidade, loja ou indicação. Quer ver o jogo em movimento e tocar em "baixar".
- **Jornadas-chave a desenhar na especificação:** Tech: busca ou indicação, home, serviço relevante, e-mail. Games: vídeo ou post, página do PicoOrb, loja (iOS ou Android), instalação. Imprensa e criadores: página do PicoOrb, kit de imprensa, contato.

## 6. Conflitos com o que já está aprovado (precisam de decisão antes da `/specify`)
| # | Conflito | Por que importa | Opções |
|---|---|---|---|
| C1 | **Analytics completo contradiz NFR-007** (0 cookies, 0 terceiros), **NFR-008** ("nenhuma coleta de dados do visitante"), **FR-027/AC-027** (nota "sem cookies nem análise") e **AC-017** | São requisitos aprovados e a promessa pública da Tech hoje | Revisão da especificação (rev. 5) e da nota de privacidade, com aprovação; AC-017 passa a descrever o estado "antes do consentimento" |
| C2 | **A CSP bloqueia scripts externos** (`script-src 'self'`) | Liberar origens do Google é **enfraquecer um controle de segurança**; a regra do projeto é não fazer isso em silêncio | Liberar só as origens necessárias e documentar em ADR, ou servir o script do próprio domínio, ou escolher ferramenta sem script de terceiros |
| C3 | **Faixa de consentimento** | Você mandou retirar a faixa que parecia aviso de cookies; analytics com consentimento reintroduz exatamente esse elemento, no topo ou no rodapé, em três idiomas | Desenhar a faixa no padrão da marca (discreta, acessível, sem bloquear), ou reconsiderar a opção |
| C4 | **Valor da medição com pouco tráfego** | Site novo, sem verba e com `noindex` até agora: o volume inicial será baixo, e quem recusar o consentimento some dos números (o modo avançado do Google recompõe parte por modelagem) | Manter a decisão, ou medir sem cookie (contador leve, em domínio seu) e **não** precisar de faixa |
| C5 | **Base legal e transferência de dados** (LGPD) | Ferramenta do Google trata dados fora do Brasil; o guia da ANPD distingue consentimento de legítimo interesse | **Revisão jurídica humana**; este discovery não é parecer |
| C6 | **Textos legais travados por hash** | Os textos do app não mudam, mas a nota de privacidade do **site** (Tech) e, se houver, a política da Games para o site precisam mudar | Atualizar só os arquivos de conteúdo do site; não tocar em `shared/legal/` |
| C7 | **`noindex` até T-91** | Nada de SEO ou de Search Console produz resultado até ele sair | T-91 vem depois da especificação e da preparação técnica (mapeadas no plano) |
Registro: a decisão de "analytics completo com consentimento" é do proprietário e está anotada; **C1 a C5 pedem confirmação explícita na aprovação deste discovery**, porque mudam o que o site promete.

## 7. Escopo (candidato)
- **Dentro:** SEO técnico e de conteúdo das duas marcas (metadados, Open Graph, imagens de compartilhamento, dados estruturados, `robots.txt`, estrutura de páginas, palavras-chave em pt-BR com en e es secundários); medição e faixa de consentimento (conforme decisão); página do PicoOrb como landing (lojas, QR, vídeo, kit de imprensa); plano de captação de clientes da Tech; plano de lançamento orgânico do PicoOrb (loja, comunidades, vídeo, imprensa); Search Console e propriedade de analytics configurados.
- **Fora (agora):** anúncios pagos; contratação de criadores; criação de conteúdo em volume; CRM; automação de e-mail; loja de aplicativos além do que a loja oferece (ASO do jogo é trabalho paralelo no repositório do jogo, ver pergunta 3).
- **Depois:** blog regular, páginas por serviço e por cidade, casos de clientes, newsletter, programa de afiliados.

## 8. Restrições, riscos e suposições
- **Restrições:** custo zero de infraestrutura (GitHub Pages), 1 a 2 h semanais de conteúdo, sem verba de mídia, `main` publica em produção, pt-BR primeiro, três idiomas por página (toda mudança de conteúdo triplica), WCAG 2.2 AA, desempenho (JS ≤ 20 KB hoje; um script de analytics e uma faixa consomem esse orçamento), CSP estrita.
- **Riscos:** (1) nada acontece em SEO sem o `noindex` sair e sem conteúdo novo; (2) pouco tráfego torna a análise estatística fraca nos primeiros meses; (3) a faixa de consentimento piora a primeira impressão que acabamos de limpar; (4) o jogo lança em 8/1 e o prazo para tudo isso é de três semanas; (5) conteúdo em 3 idiomas dilui o esforço de 1 a 2 h por semana; (6) mudar a nota de privacidade sem revisão jurídica.
- **Suposições a validar:** o público da Tech pesquisa em português e responde a e-mail; o maior retorno inicial de SEO da Tech vem de poucas páginas bem feitas (serviços e casos), não de volume; o PicoOrb ganha mais com loja, vídeo e comunidades do que com busca no Google; o legítimo interesse pode bastar para medição simples (precisa de parecer).

## 9. Perguntas em aberto
1. **Tech, quem e onde:** porte e segmento das empresas-alvo, região (Brasil todo ou cidade) e faixa de projeto; isso define palavras-chave, mensagem e canais.
2. **Redes e contas existentes:** perfis de LinkedIn, Instagram, TikTok e YouTube da Marcic Tech e do jogo; quem posta e com que frequência.
3. **Lojas:** quando as páginas do PicoOrb entram no ar nas lojas, e se os textos de loja (ASO) e o vídeo de pré-visualização já existem; para linkar e para o marcador de dados estruturados.
4. **Metas:** quanto seria um bom resultado para a Tech em 90 dias (por exemplo, número de conversas) e para o PicoOrb em 30 dias (instalações).
5. **Analytics:** confirmar a opção "completo com consentimento" depois de ler C1 a C5, ou trocar por contador leve sem cookie (que não exige faixa nem muda a CSP para terceiros se hospedado em domínio seu).
6. **Parecer jurídico:** quem faz a revisão de LGPD (advogado de confiança) e em que prazo, já que a nota de privacidade e a faixa dependem disso.
7. **Contas:** Search Console e propriedade de analytics em qual conta Google; a verificação do domínio é por DNS e depende do acesso ao Squarespace (2FA pendente).
8. **Idiomas no SEO:** pt-BR como foco de busca na Tech e en e es só como tradução do site, ou investir em palavras-chave de inglês e espanhol também.

## 10. Glossário (semente)
ASO: otimização da página do app na loja. UTM: parâmetros no link que dizem de onde veio o visitante. CTR: cliques sobre impressões. Dados estruturados: marcação para o buscador entender a página. Search Console: painel gratuito do Google com buscas e indexação. Modo de consentimento: mecanismo do Google que ajusta a coleta conforme a resposta do visitante. Legítimo interesse: base legal da LGPD alternativa ao consentimento, sujeita a teste de necessidade.

## 11. Próximo passo
Aprovação deste discovery (com C1 a C5 decididos ou encaminhados) → `/specify` (requisitos novos e revisão de NFR-007/008 e FR-027, em rev. 5) → `/architect` (ADR de medição e de CSP) → `/impl-plan` → implementação → T-91.
