# Medição: roteiro de configuração e leitura (GA4)

> Status: **proposta para sua conferência** (A-2A e A-52 do plano). Escrito em 2026-12-16. Os nomes dos menus do Google mudam; se algum não bater, o objetivo de cada passo está escrito ao lado.
> Código, decisões e limites: [ADR-0009](../adr/0009-medicao-ga4-consent-mode-avancado.md), [ADR-0011](../adr/0011-consentimento-e-cookies.md), [arquitetura §11](../architecture/seo-analytics-acquisition.md).

## 1. O que já está pronto no código
- Faixa de consentimento, "Preferências de privacidade" no rodapé, notas `/privacidade/` (3 idiomas, em rascunho até você aprovar) e o carregamento do Google em modo avançado.
- **Tudo desligado até você colocar os identificadores** em [`shared/measurement.json`](../../shared/measurement.json): `evaluation` (usado enquanto o modo de avaliação existir) e `production` (usado depois). Sem identificador: nenhum script do Google, nenhuma faixa, CSP só do próprio domínio.
- `npm run verify:browser` confere no Chrome (Google bloqueado) os estados inicial, recusado, aceito, revogado, escolha vencida e texto novo; com `-- --google=real` confere o mesmo com o Google de verdade (é o portão de publicação, AC-095).

## 2. Criar as duas propriedades [você, A-2B]
1. Em analytics.google.com, **Admin → Criar → Propriedade**. Crie **"Marcic (avaliação)"** e **"Marcic (produção)"**: fuso `(GMT-03:00) Brasília`, moeda BRL, categoria do setor "Tecnologia" (ou a mais próxima).
2. Em cada propriedade: **Fluxos de dados → Web**. Endereço: `games.marcic.tech` (nome "Marcic Games + Tech"). **Desligue a "Medição aprimorada"** (rolagem, cliques de saída, downloads, pesquisa no site, vídeo): ela enviaria eventos fora da lista aprovada (FR-078, AC-094).
3. Anote o **ID de métricas** (`G-XXXXXXXXXX`) de cada fluxo e me envie. Eu grava em `shared/measurement.json`; nada de ID em chat público.
4. Em **Configurar configurações de tag → Mostrar tudo**: adicione `marcic.tech` e `games.marcic.tech` em **Configurar seus domínios** (ligação entre domínios, FR-080).

## 3. Configuração conservadora (confere AC-068)
Faça nas duas propriedades e marque quando concluir.

| ☐ | Onde | Ajuste | Por quê |
|---|---|---|---|
| ☐ | Admin → Coleta e modificação de dados → **Retenção de dados** | Eventos: **2 meses** | Retenção mínima (FR-081, ADR-0009) |
| ☐ | **Coleta de dados** | **Desligar** sinais do Google (Google signals) | Sem ligação com contas Google (FR-081) |
| ☐ | **Compartilhamento de dados** | Desmarcar tudo (produtos do Google, suporte técnico, especialistas) | Sem compartilhamento |
| ☐ | **Coleta de dados** → coleta detalhada de localização e dispositivo | Conferir e manter **desligada** | Menos dado pessoal (ADR-0009, decisão 8) |
| ☐ | Fluxo → Configurar tag → **Ocultar dados (Redact data)** | Ligar para e-mail e parâmetros de consulta | Segurança extra: o código já não envia nada disso |
| ☐ | Fluxo → Configurar tag → **Definir tráfego interno** + **Filtros de dados** | Criar a regra "tráfego interno" (seu IP) e ativar o filtro; ativar também o filtro de desenvolvedor | Suas visitas não contam |
| ☐ | Fluxo → Configurar tag → **Listar referências indesejadas** | Adicionar `marcic.tech` e `games.marcic.tech` | A navegação entre os dois sites não vira "origem: referência" |
| ☐ | Admin → **Termos de tratamento de dados** | Aceitar | Exigido pelo Google |
| ☐ | Admin → **Acesso** | Só a sua conta, com **verificação em duas etapas** ligada na conta Google | Acesso mínimo (FR-081) |
| ☐ | Admin → Personalização de anúncios / Google Ads / Search Ads | **Não vincular nada** | Sem anúncios (restrição do pedido) |

## 4. Eventos, parâmetros e eventos-chave
Lista fechada (FR-078, [`events.js`](../../packages/ui/src/analytics/events.js)); só são enviados **depois de Aceitar**:

| Evento | Quando | Parâmetros |
|---|---|---|
| `page_view` (automático) | Toda página (inclusive os sinais sem cookie) | `site` (`tech`/`games`), `language` |
| `contact_click` | Clique no contato por WhatsApp | `service` (`apps`, `sites`, `platforms`, `migration`, `case`, `press`; vazio fora disso) e `channel` (`whatsapp`). **Nunca o número nem a mensagem** |
| `brand_link_click` | Clique em "Conhecer o PicoOrb" | `target` |
| `store_click` | Clique nos botões da App Store e do Google Play (só depois do lançamento) | `store` (`ios`/`android`), `placement` (`hero`, `download`, `footer`) |
| `download_page_view` | Abriu `/picoorb/baixar/` | — |
| `press_kit_download` | Baixou um arquivo do kit de imprensa | `file` |
| `language_switch` | Trocou o idioma | `to` |
| `video_start` | Primeira reprodução de um vídeo | `video` |

Eventos automáticos da base do GA4 que continuam existindo: `session_start`, `first_visit`, `user_engagement`.

1. **Admin → Definições personalizadas → Criar dimensão personalizada** (escopo **Evento**), uma para cada parâmetro: `site`, `language`, `service`, `target`, `store`, `placement`, `file`, `to`, `video`. Sem isso o parâmetro existe, mas não aparece nos relatórios.
2. **Admin → Eventos**: marque como **evento-chave** `store_click` (conversão principal do PicoOrb), `contact_click` (conversão principal da Tech) e `press_kit_download`.

## 5. Convenção de UTM (obrigatória em todo link que você publicar)
Formato: `?utm_source=<onde>&utm_medium=<tipo>&utm_campaign=<nome>`; tudo **minúsculo, sem acento, sem espaço** (hífen ou sublinhado).

| Onde você publica | `utm_source` | `utm_medium` | `utm_campaign` (exemplo) |
|---|---|---|---|
| Perfil do Instagram/TikTok/YouTube | `instagram`, `tiktok`, `youtube` | `social` | `picoorb_lancamento` |
| Vídeo ou publicação paga por criador (se um dia houver) | nome do criador | `creator` | `picoorb_<criador>` |
| Grupo, fórum, comunidade (Reddit, Discord) | `reddit`, `discord` | `comunidade` | `picoorb_pre_lancamento` |
| E-mail e mensagens diretas a imprensa | `email` | `imprensa` | `picoorb_kit` |
| QR em material impresso | `qr` | `impresso` | `picoorb_cartaz` |
| Assinatura de e-mail e cartão de visita | `assinatura` | `offline` | `tech_assinatura` |

- **QR:** a lista de campanhas fica em [`tools/media/qr-campaigns.json`](../../tools/media/qr-campaigns.json); `node tools/media/qr.mjs` gera um QR por campanha com a UTM dentro.
- Sempre aponte para `https://games.marcic.tech/picoorb/baixar/` (PicoOrb) ou `https://marcic.tech/` (Tech). Só `utm_*` chega ao Google; o resto da URL é cortado pelo código.
- Quem recusa o consentimento fica fora dos relatórios de eventos. Os números de loja (§6) são o contrapeso.

## 6. Painéis e os 6 números do mês
Um relatório por semana, 10 minutos. Os seis números que decidem o que fazer:

| # | Número | Onde ler | Para que serve |
|---|---|---|---|
| 1 | Visitas por origem (`utm_source`) ao `/picoorb/` e `/picoorb/baixar/` | GA4 → Aquisição → Aquisição de tráfego | Qual divulgação traz gente |
| 2 | Cliques em loja (`store_click`) por `placement` | GA4 → Eventos | A chamada para instalar funciona? |
| 3 | Instalações e páginas vistas na loja, por canal | App Store Connect (Análises → Fontes) e Play Console (Aquisição) | O número que importa de verdade; não depende de consentimento |
| 4 | Cliques de contato por serviço (`contact_click`) | GA4 → Eventos | Interesse da Tech por serviço |
| 5 | Impressões, cliques e posição no Google | Search Console (§ SEO) | A busca encontra a página? |
| 6 | Taxa de aceitar a medição | Aceites ÷ visitas (compare `gcs=G101` com o total no DebugView, ou usuários com e sem cookie) | Se muita gente recusa, o GA4 subestima; confie mais nas lojas |

Regra de leitura: **compare mês com mês e canal com canal**, não números absolutos. Pouco tráfego orgânico = números pequenos; olhe tendência e custo em horas.

## 7. Conferir antes de publicar [A-2C]
1. Coloque o ID de **avaliação** em `shared/measurement.json`; construa e abra o site de avaliação.
2. GA4 → Admin → **DebugView** (ative com a extensão "Google Analytics Debugger" ou `?debug_mode=1` só no seu navegador): confira os eventos da tabela §4, **nenhum** evento de medição aprimorada, `page_location` só com origem, caminho e UTM.
3. Aceite nos dois sites e navegue de um para o outro: a visita deve aparecer como **uma** sessão (ligação entre domínios).
4. Rode `npm run verify:browser -- --google=real` (precisa de internet) e guarde a saída no registro da publicação.

## 8. Reverter
Medição entra e sai por configuração: esvazie o ID em `shared/measurement.json` e publique. Sem ID, o site volta a não carregar nada do Google e a CSP volta ao padrão. Os textos de privacidade devem voltar à versão "sem medição" **no mesmo ato** (a Tech faz isso sozinha: o resumo troca conforme o ID existir; as notas `/privacidade/` deixam de ser geradas).
