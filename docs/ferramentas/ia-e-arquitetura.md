# IA e arquitetura

Uma direção voltada a arquitetura e trabalho com agentes. Escrito em 29/12/2026.

## Ideias

| Ideia | Problema | O que já existe |
| --- | --- | --- |
| Guardião de arquitetura | O agente ignora uma decisão | [adr-kit](https://github.com/rvdbreemen/adr-kit), testado abaixo |
| Passagem de bastão | Decisões se perdem entre agentes e sessões | [ai-memory](https://aimemory.sh/) |
| Raio-X de contexto | Não se sabe o que o agente lê nem quanto pesa | Vários linters, como [ruleslint](https://github.com/namnhcntt/ruleslint) |

## Teste do adr-kit

Commit `974884f`, em uma cópia deste repositório, com o modelo de IA desligado. Só o verificador de diffs (`adr-judge`), o `adr-lint` e o `adr-context`.

**Regra testada:** `src/domain` não importa outras camadas.

| Caso | Regra ingênua (só o alias `@/`) | Regra cuidadosa | Lint do projeto |
| --- | --- | --- | --- |
| Import com alias | barrou | barrou | barrou |
| Caminho relativo | **passou** | barrou | barrou |
| Import dinâmico | barrou | barrou | barrou |
| Import em várias linhas | **passou** | barrou | barrou |
| Reexportação | barrou | barrou | barrou |
| Só um comentário (não viola) | **barrou** | **barrou** | passou |
| Sem a barra final | **passou** | barrou | barrou |
| `react` no domínio | **passou** | barrou | barrou |

## Falhas e limites

1. **A regra é uma expressão regular escrita à mão.** Uma regra ingênua deixou passar violações sem nenhum aviso.
2. **Falso positivo em comentário**, porque compara texto linha a linha.
3. **Só olha o que mudou.** Violação já commitada não aparece. É o desenho dele.
4. **Exige cerimônia:** o `adr-lint` reprovou um registro curto por faltar quatro seções, e não leu listas escritas em uma linha no cabeçalho.
5. **Busca por palavras:** com o registro em português, a pergunta em inglês não achou nada.

**Não testado:** o aviso antes da edição (hooks), o julgamento por IA e outras linguagens.

## Conclusão

**Não justifica um produto novo.** Com a regra bem escrita ele barrou todas as violações. A lacuna que sobra é ajudar a escrever e testar a regra, e isso cabe melhor como contribuição ao próprio adr-kit. Neste repositório, o ESLint já resolve.
