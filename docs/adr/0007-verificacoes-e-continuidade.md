# ADR-0007: Verificações de qualidade, publicação e verificação periódica

- Status: **Accepted** (2026-12-16)
- Date: 2026-12-16
- Drivers: NFR-001 a NFR-006, NFR-009, NFR-011, NFR-014, NFR-017, NFR-018, AC-041, AC-054, AC-058; regra global: nada é declarado aprovado sem execução e saída observada.

## Context
Sem hospedagem de pré-visualização, sem staging e com um app que depende de três URLs, a rede de segurança é a automação. O repositório é público; Actions grátis têm limite de minutos, mas um site estático cabe com folga.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. Verificações em GitHub Actions + script de fumaça depois de publicar + agendamento semanal** | Grátis; dentro do repositório; bloqueia a publicação | Agendamento é desligado após 60 dias sem atividade em repositório público (documentação do GitHub); depende do GitHub para verificar o GitHub | R$ 0 | Baixo |
| B. Monitor externo gratuito (serviço de uptime) em complemento | Independente do GitHub; avisa por e-mail | Terceiro recebe as URLs (públicas) e o e-mail de alerta; mais uma conta | R$ 0 | Baixo |
| C. Só verificação manual antes de cada publicação | Sem automação | Falha humana nas semanas críticas | R$ 0 | Nenhum |

## Decision
**Opção A**, com B como complemento **opcional** (decisão do proprietário, ver portão).

Etapas do fluxo (`push` e pull request):
1. `npm ci`; verificação de tipos e esquemas do Astro; construção dos dois sites.
2. **HTML válido** (`html-validate`), **links internos e a lista das URLs antigas** (script próprio sobre `dist`), **paridade de idiomas e traduções aprovadas**, **limite das imagens** (≤ 200 KB cada, ≤ 12 MB total), **hash dos textos legais**, **igualdade dos dois `app-ads.txt`**, **contraste calculado dos tokens** (script que lê os tokens e falha abaixo de 4,5:1/3:1).
3. **Acessibilidade e desempenho** nos modelos de página: axe-core com um navegador de teste e Lighthouse CI com orçamentos (NFR-004, NFR-005). Essas ferramentas só entram se couberem no plano (cada dependência nova é justificada lá); o resultado não substitui a passagem manual de teclado nem o `/visual-qa`.
4. **Publicação** só se tudo passar e apenas em `main`.
5. **Fumaça depois de publicar:** script que acessa, nos domínios de produção, as URLs canônicas (3 idiomas), as 3 URLs antigas com âncora (confere conteúdo e destino), os dois `app-ads.txt` e `404`; falha abre uma issue.
6. **Semanal:** o mesmo script de fumaça (NFR-009).

**Mitigação do agendamento desligado:** (a) o proprietário cria um lembrete trimestral para abrir a aba Actions e reativar se preciso; (b) qualquer commit conta como atividade, então manter manutenção de dependências ao menos a cada 50 dias; (c) se o proprietário aceitar, o monitor externo (B) cobre o caso em que o agendamento parou. Isso é um risco aceito e documentado, não resolvido.

Segurança do fluxo: `permissions` mínimas por job, ações fixadas por hash, segredo da chave de implantação só no job de publicação em `main`, sem `pull_request_target`.

## Consequences
- Positivo: cada critério de aceitação automatizável tem uma verificação; falhas bloqueiam a publicação; reversão testável.
- Negativo: mais dependências de desenvolvimento (validador, axe, Lighthouse CI) a manter; verificação periódica fica sujeita ao desligamento por inatividade.
- Rever se: o tempo de execução passar de poucos minutos ou o agendamento falhar na prática.
