# A escolha

Critério decidido em 29/12/2026: **fazer uma muito bem, mesmo com concorrentes.** Status: **o Raio-X de contexto foi comparado com o `/context`** (ver o fim). A recomendação agora é o limpa-log, sem confirmação.

## Comparação

Notas de 1 (fraco) a 3 (forte), por julgamento.

| Ideia | Uso próprio | Mostra arquitetura e IA | Fácil de explicar | Esforço baixo | Total |
| --- | --- | --- | --- | --- | --- |
| **Raio-X de contexto** | 3 | 3 | 3 | 2 | **11** |
| Guardião de arquitetura | 3 | 3 | 2 | 1 | 9 |
| Limpa-log | 2 | 1 | 3 | 2 | 8 |
| Raio-X de fluxo | 1 | 2 | 2 | 2 | 7 |
| Quanto cobrar | 1 | 1 | 3 | 2 | 7 |

## Recomendação: Raio-X de contexto

A pessoa solta a pasta do projeto no navegador e vê **o que o agente lê antes de ela digitar qualquer coisa**.

- **Mapa por pasta:** quais arquivos de instrução carregam, em que ordem e de onde vêm.
- **Peso:** tokens estimados de cada um.
- **Problemas:** repetição, contradição provável e caminho que não existe.

### O que seria "bem feito"

- Começar por **um agente (Claude Code)** e acertar as regras dele, conferidas na documentação oficial. Depois Codex e Cursor.
- Funcionar em 10 segundos, com um projeto de exemplo.
- Nada sai do navegador, com teste que prova.
- Dizer que os tokens são estimativa.

### Onde se diferencia

Os linters que achei apontam problemas em um arquivo. A aposta é **mostrar o conjunto que é carregado**, de forma visual. Não verifiquei todos eles.

### Riscos

- As regras de carregamento mudam, e a ferramenta precisa acompanhar.
- O público é quem usa agentes: menor que "todo mundo".
- **O Claude Code já tem o comando `/context`**, que mostra o peso do contexto da sessão atual. A ferramenta só se justifica pelo mapa do projeto inteiro, sem abrir o agente, e depois por outros agentes. **Comparar antes de construir.**

### Como saber se deu certo

Oito semanas após o lançamento: ainda há uso próprio, e pessoas de fora voltaram ou comentaram.

## Comparação com o `/context`

Claude Code 2.1.332, projeto de teste com `CLAUDE.md` em três níveis, um `@import` válido, um quebrado e duas regras.

| Pergunta | `/context all` |
| --- | --- |
| Que arquivos carregaram nesta pasta, e quanto pesam? | **Mostra**, com caminho e tokens |
| Os `@import` entram? | **Mostra** |
| O que carregaria nas outras pastas e nas regras com `paths`? | Não mostra antes de carregar |
| `@import` para arquivo que não existe | Não avisou |
| Instruções que se contradizem (npm x pnpm) | Não avisou. A [documentação](https://code.claude.com/docs/en/memory) cita uma auditoria em `/doctor`, não testada |

**Veredito:** a promessa principal ("veja o que o agente lê") já vem pronta. Sobram o mapa do projeto inteiro e o `@import` quebrado, pouco para ser o projeto principal. **Descartar.**

## Próxima da lista: limpa-log

Volta pelo critério novo, de fazer bem mesmo com concorrentes: usa Rust de verdade, custa zero, explica-se em uma frase ("limpe antes de colar na IA"). Detalhe em [limpa-log.md](limpa-log.md). O Guardião tem nota maior na tabela, mas o teste do adr-kit mostrou pouco a acrescentar.
