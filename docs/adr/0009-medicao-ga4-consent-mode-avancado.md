# ADR-0009: Medição com Google Analytics 4 em Consent Mode avançado, por `gtag.js` direto e adaptador

- Status: **Accepted** (2026-12-16)
- Date: 2026-12-16
- Drivers: FR-075 a FR-082, FR-100, NFR-019, NFR-020, NFR-021, decisões D-1 e D-7 do proprietário (analytics completo; modo avançado)
- Altera: NFR-007, NFR-008, FR-027, AC-017, AC-027 (rev. 5.1 da especificação); [ADR-0001](0001-hospedagem-e-dns.md) (CSP sem terceiros)

## Context
O proprietário decidiu medir com **analytics completo** e, depois de ver a alternativa conservadora, pediu o **modo avançado** do Consent Mode do Google. O site hoje não tem terceiros, cookies nem coleta. É decisão dele, e esta ADR registra **o que ela implica**, não a rediscute.

Fatos conferidos na documentação do Google em 2026-12-16:
- No modo avançado as tags carregam **antes** do aviso e enviam **sinais sem cookie** mesmo com consentimento negado; no básico nada é enviado antes da resposta.
- A modelagem de comportamento só ativa se a propriedade tiver ≥ 1.000 eventos por dia com `analytics_storage` negado por ≥ 7 dias **e** ≥ 1.000 usuários por dia com consentimento concedido em ≥ 7 dos 28 dias anteriores, e mesmo assim sem garantia ([ajuda do GA4](https://support.google.com/analytics/answer/11161109)).

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. GA4 por `gtag.js` direto, Consent Mode avançado, atrás de adaptador** | Escolha do proprietário; poucos eventos e poucas origens; sem contêiner; adaptador isola o fornecedor | Terceiro com acesso ao DOM; sinais antes do aceite; depende do Google | Grátis | Baixo: trocar o adaptador e a CSP |
| B. Google Tag Manager | Troca de tags sem publicar | Mais código de terceiro e mais origens; contêiner editável fora do Git (fere "tudo em Git"); sem necessidade com 10 eventos | Grátis | Médio |
| C. Contador sem cookie (Plausible, Umami, GoatCounter) | Sem faixa, sem cookie; mais simples; melhor para a CSP | **Rejeitado pelo proprietário** | Grátis (auto-hospedado precisa de servidor) ou pago | Baixo |
| D. GA4 por servidor (proxy de primeiro domínio) | Menos exposição ao Google no navegador | Precisa de servidor; contraria custo zero e o desenho estático | Servidor | Alto |
| E. GA4 em modo **básico** | Nada vai ao Google antes do aceite | **Substituído** pela decisão D-7 | Grátis | Baixo |

## Decision
**Opção A.**
1. O consentimento padrão é **tudo negado**: `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`. Só `analytics_storage` pode virar concedido (ao Aceitar). Os três de anúncio **nunca** são concedidos.
2. Ordem fixa, por **arquivo próprio** (sem JS em linha): `measure.js` define o padrão (ou o valor da escolha guardada), configura o gtag e só depois injeta o `gtag.js`, depois de `load` e de ociosidade.
3. **Shim do `gtag`:** o `gtag.js` só entende o objeto `arguments` empurrado no `dataLayer`; o adaptador define `function gtag(){ dataLayer.push(arguments) }` literalmente (um array de `...args` seria ignorado em silêncio e o consentimento padrão se perderia). Teste unitário do shim e conferência no DebugView. O agendamento do carregamento usa `requestIdleCallback` **com recuo para `setTimeout`** (o Safari não tem o primeiro).
3b. Configuração do gtag: `cookie_domain: "none"` (cookie só do endereço; ADR-0011), `cookie_flags: "SameSite=Lax;Secure"`, `cookie_expires: 15552000` (180 dias), `allow_google_signals: false`, `allow_ad_personalization_signals: false`, `send_page_view: true`, ligação entre domínios (`marcic.tech`, `games.marcic.tech`).
4. Só **GA4**; nenhum pixel de anúncio, Google Ads, remarketing ou Floodlight.
5. **Duas propriedades:** avaliação e produção, em `shared/measurement.json`; escolhida pelo modo de publicação (FR-100). Sem identificador, nada carrega e a faixa não aparece.
6. A propriedade é configurada pelo **roteiro** `docs/marketing/medicao.md` (retenção de eventos de 2 meses, sinais desativados, sem compartilhamento, filtros de tráfego interno, eventos de conversão, acesso só do proprietário com verificação em duas etapas).
7. **Páginas e URLs:** `page_location` e `page_referrer` são **fixados em código** para origem, caminho e parâmetros `utm_*`; a "medição aprimorada" (scroll, cliques de saída, download de arquivo, pesquisa) fica **desligada na propriedade**, e "Redact data" ligado (roteiro); `url_passthrough` é proibido; o acesso ao `localStorage` fica em `try/catch` (falhou = negado); a medição não cria outra chave em `localStorage`, `sessionStorage` ou IndexedDB além de `marcic-consent` (teste).
8. **Base legal e transferência:** os sinais sem consentimento **não** têm o consentimento como base; a nota precisa indicar outra (legítimo interesse, com teste de balanceamento feito por quem fizer a revisão jurídica) e citar a **transferência internacional** (LGPD, art. 33). Cada versão do texto da faixa é guardada de forma imutável no Git (única prova disponível de qual texto foi mostrado). Na propriedade GA4: aceitar os termos de tratamento de dados e conferir as opções de coleta detalhada de localização e dispositivo (roteiro).
9. **Proteções opcionais, desligadas, só com decisão do proprietário:** `basicModeRegions` (aproximação por fuso horário; `Europe/*` não cobre `Atlantic/Canary`, `Atlantic/Madeira` e `Atlantic/Azores` e inclui países fora da UE) e **respeitar `navigator.globalPrivacyControl`** (não carregar o `gtag.js` quando o sinal estiver ligado). Ambas **estreitam** o modo avançado pedido, por isso não são aplicadas por conta própria.
10. **Público:** um jogo de celular pode atrair menores (LGPD, art. 14); conferir a classificação etária nas lojas é ação do proprietário.
11. **Chave desligada de proteção (item 9 acima):** `basicModeRegions` (fuso horário do navegador, ex.: `Europe/*`) faria esses visitantes usarem o modo básico. **Só liga por decisão do proprietário.**

## Consequences
- **Divulgação obrigatória:** a faixa e as duas notas de privacidade dizem que, mesmo ao recusar, o Google recebe sinais de acesso sem cookie e sem identificador persistente, **com o endereço de rede e dados do navegador (user agent, página de origem, momento)**, e não pode afirmar "sem identificação pessoal" (a documentação do Google não diz se o IP vai nos sinais, e o IP chega ao servidor de qualquer forma; na LGPD, IP é dado pessoal); não podem sugerir que recusar não envia nada (FR-076, FR-079, AC-066). Os textos precisam da aprovação do proprietário antes de a medição entrar (AC-090).
- **A promessa "sem cookies, sem análise" acaba** na mesma publicação em que a medição entra; a nota atual da Tech sai nela.
- **Modelagem provavelmente inativa** no lançamento orgânico (limiares acima). Quem recusa fica fora dos relatórios; o contrapeso são os painéis das lojas e o Search Console.
- **Desempenho:** o script do Google carrega em todos os estados. Meta ≥ 90 (NFR-021) medida na primeira entrega e fixada ali. Se não bater, o plano de recuo é o modo básico no primeiro carregamento (nova decisão do proprietário).
- **Risco regulatório** (LGPD; visitantes da UE em `es` e `en`): aceito pelo proprietário (D-6); revisão jurídica recomendada, não bloqueante.
- **Sem prova de consentimento** guardada no servidor (escolha só no navegador): lacuna conhecida.
- Rever se: o Lighthouse não bater a meta; o parecer jurídico exigir mudança; os dados mostrarem que quase todos recusam e a medição não serve; o Google mudar o comportamento do modo avançado.

## Adendo (2026-12-16): fatos verificados na implementação
- **Verificado com o Google real** (identificador de teste, `npm run verify:browser -- --google=real`): `gcs=G100` com tudo negado e `gcs=G101` depois de Aceitar; cookies `_ga` e `_ga_<ID>` só do próprio endereço, `SameSite=Lax`, `Secure`, ~180 dias; 0 violações de CSP; nenhum e-mail nas requisições.
- **Eventos personalizados só saem com o consentimento concedido.** Os eventos automáticos da base do GA4 (`page_view`, `session_start`, `first_visit`, `user_engagement`) continuam existindo e são os únicos que o Google aceita sem cookie; a verificação os admite e rejeita qualquer outro fora da lista fechada.
- **Peso do Google medido:** 157 KB transferidos por carregamento (limite NFR-021: 175 KB). Orçamento da primeira entrega fixado nesse valor.
- **Não verificável localmente:** a ligação entre domínios (`_gl`) entre `marcic.tech` e `games.marcic.tech`; conferir com o DebugView depois da publicação (medicao.md §7).
- **Empacotamento:** sem identificador, nenhum arquivo de medição existe no `dist` (poda de scripts órfãos no build e verificação que reprova qualquer `.js` com o endereço do Google).
