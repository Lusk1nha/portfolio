# 2. Motor de detecção

Medido com os mesmos sete padrões, em um log de 9,6 MB (Node, neste computador).

| Opção                         | gzip   | tempo |
| ----------------------------- | ------ | ----- |
| `regex` completo, com Unicode | 214 KB | 30 ms |
| `regex` sem tabelas Unicode   | 187 KB | 22 ms |
| `regex` sem Unicode e sem DFA | 154 KB | 2,1 s |
| `regex-lite`                  | 34 KB  | 1,6 s |

Varredores escritos à mão ficam abaixo de 3 KB, mas cada detector novo vira
código de análise, e é aí que entram os erros.

**Escolha:** `regex` sem Unicode, com DFA.

**Motivo:** um detector novo é uma linha de padrão, o tempo é linear (sem
travamento por entrada maliciosa) e 20 MB cabem em menos de um segundo. O peso
só recai em quem abre a ferramenta.

**Também decidido**

- Só Rust, sem versão reserva em TypeScript: duas implementações de uma regra de
  segurança divergem. Sem WebAssembly, a tela diz que não dá para limpar.
- O Rust devolve posições em unidades UTF-16, as do JavaScript. Há testes com
  acentos, emoji e chinês.
- Tokens são reconhecidos por prefixo e tamanho mínimo, sem máximo.

## Medido depois de construído

O módulo tem 552 KB. Vai dentro do código do Worker (a política da página proíbe
buscá-lo), em base64, o que comprime pior: a peça baixada depois da primeira
pintura tem **282 KB em gzip e 214 KB em brotli**, acima dos 187 KB do módulo
sozinho. A página em si tem 142 KB de JavaScript (120 KB em brotli).

## Como as regras são provadas

`corpus.test.ts` passa textos inteiros pelo motor: `.env`, JSON, HAR, cabeçalhos,
strings de conexão, arquivos de configuração, comandos, dados brasileiros, logs
comuns e código-fonte. Cada caso diz o que tem de sair e o que tem de ficar
igual. Um formato novo que escapar entra primeiro ali, depois na regra.
