# limpa-log: arquitetura

A pessoa cola um log ou solta um arquivo e recebe uma cópia sem segredos e sem
dados pessoais. Tudo acontece no navegador.

## Visão geral

```mermaid
flowchart LR
  subgraph page["limpa-log.html (documento próprio, CSP própria)"]
    UI["presentation/redactor<br/>React, shadcn, buraco negro"]
  end
  subgraph app["application/use-cases/redaction"]
    UC["CleanText"]
  end
  subgraph dom["domain/redaction (puro)"]
    R["Redaction<br/>marcadores, manter, saída"]
    C["catálogo de detectores"]
    P(["porta Scanner"])
  end
  subgraph infra["infrastructure/redaction"]
    A["WorkerScanner"]
    W["Web Worker (blob)"]
    X["redactor.wasm (Rust)"]
  end
  UI --> UC --> R --> C
  UC --> P
  A -. implementa .-> P
  A <-- mensagens --> W --> X
```

As setas de dependência apontam para o domínio. O `eslint.config.js` já barra o
contrário.

## Caminho de um texto

1. A tela entrega o texto ao caso de uso `CleanText`, que recusa o que está
   vazio, é grande demais ou é binário, com um erro tipado.
2. A porta `Scanner` manda o texto ao Worker, e o Rust devolve só posições e
   tipos. O texto limpo não é montado lá.
3. `Redaction` numera os marcadores, aplica o que a pessoa desligou ou quis
   manter e produz a saída. É imutável e não conhece React nem o navegador.
4. A tela desenha só as linhas visíveis.

## Pastas

```
src/domain/redaction/              Finding, Redaction, catálogo, erros
src/domain/ports/Scanner.ts
src/application/use-cases/redaction/CleanText.ts
src/infrastructure/redaction/      workerScanner, scan.worker, redactor.wasm
src/presentation/redactor/         entrada, telas, buraco negro, textos (5 idiomas)
src/presentation/components/ui/    componentes do site + os do shadcn
wasm/redactor/                     um arquivo por família de detector
limpa-log.html                     segunda entrada do Vite
```

## Acrescentar um detector

1. Uma regra em `wasm/redactor/src/rules/<família>.rs`: nome, padrão e, se
   houver, validador (dígito verificador, por exemplo).
2. Uma linha no catálogo do domínio: categoria, nome do marcador e confiança.
3. Casos que devem e que não devem ser detectados.

Um teste falha se uma regra do Rust não tiver linha no catálogo, ou o inverso.
Uma segunda ferramenta seria outra entrada e outra pasta. Não há estrutura de
"plugins": só existe uma ferramenta.

## Decisões

- [1. Página própria, fora do app](01-pagina.md)
- [2. Motor de detecção](02-deteccao.md)
- [3. Privacidade garantida pelo navegador](03-privacidade.md)
- [4. Componentes: site e shadcn](04-componentes.md)
- [5. Buraco negro e animações](05-visual.md)

## Entregas, nesta ordem

1. Domínio e testes.
2. Motor em Rust, Worker e testes com dados inventados e entradas quebradas.
3. Página, CSP, pré-renderização e o teste que falha se o conteúdo aparecer em
   qualquer requisição.
4. Telas com os componentes, nos cinco idiomas.
5. Buraco negro e animações.
6. Medições, acessibilidade, navegador de verdade e revisão do código.

## Depois da primeira entrega

- **Restaurar a resposta.** `Redaction.restore` troca os marcadores de um texto
  de volta pelos valores, inclusive quando o markdown os escapou. Fica só na
  memória: fechar a aba ou limpar outro log apaga o mapa.
- **Outro log sem voltar.** Colar na tela do resultado limpa o novo texto, com
  desfazer. A animação de limpeza aparece só na primeira vez.
- **Esconder pela seleção.** O trecho selecionado vira um termo.

- **Corpos em base64 de HAR.** `expandEncodedBodies` decodifica os que são
  texto antes da varredura; a cópia limpa sai com eles legíveis. Imagens e
  binários ficam como estavam, e a tela avisa.

## Ainda fora

Base64 solto, fora do campo `encoding` de um HAR;
nomes e endereços; posições soltas, como os valores de um `INSERT`.
