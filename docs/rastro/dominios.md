# Rastro: domínios

Desenho de 30/12/2026. Complementa a [proposta](proposta.md). Tudo aqui existe
no código.
Decisão do Lucas: o motor é em **Rust**.

## As palavras

Uma palavra, um sentido, no código e na conversa.

| Palavra | No código | O que é |
| --- | --- | --- |
| Marca | `Marker` | O e-mail inventado, único, que a ferramenta gera |
| Gravação | `Recording` | O que o navegador enviou durante a visita |
| Envio | `Dispatch` | Uma requisição ou mensagem que saiu |
| Trecho | `Surface` | Onde o dado pode estar num envio: endereço, cabeçalho, corpo |
| Disfarce | `Layer` | Codificação que dá para desfazer: url, escape de JSON, base64, hex, gzip, zlib |
| Digital | `Fingerprint` | Hash da marca. Não se desfaz: calcula-se antes e compara-se |
| Rastro | `Trail` | O caminho até a marca: trecho e disfarces, em ordem |
| Destino | `Destination` | Quem recebeu: o próprio site ou um terceiro |
| Laudo | `Report` | Quem recebeu, como, e **o que não foi lido** |

## Três domínios

```
 CAPTURA                BUSCA                  LAUDO
 TypeScript             Rust                   TypeScript
 .har → Recording  ──►  bytes + Marker  ──►    Trails → Report
 conhece formatos       conhece disfarces      conhece significado
```

Cada um ignora os outros:

- **Captura** traduz o HAR. Diferenças entre Chrome e Firefox morrem aqui.
- **Busca** recebe bytes e a marca. Não sabe o que é HAR, site ou empresa.
- **Laudo** decide quem é terceiro, agrupa e conta. Não sabe o que é gzip.

É a fronteira do limpa-log: o Rust diz **onde está**, o TypeScript diz **o que
significa**.

## Por que Rust aqui

- O navegador não calcula MD5 pela Web Crypto, e a descompactação dele é
  assíncrona, o que complica desfazer camada dentro de camada.
- Dá para **parar no meio** de um arquivo feito para explodir ao descompactar.
- Um só lugar para testar tudo, sem navegador.

O JSON do HAR continua lido pelo `JSON.parse`, já dentro do Worker. Levá-lo ao
Rust aumentaria o download sem ganho provado.

## O motor

```
wasm/tracer/src/
  lib.rs           fronteira com a página, como no redactor
  marker.rs        a marca e suas digitais
  layers/          uma peça por disfarce
  search.rs        desfaz, procura e respeita os limites
```

Um disfarce novo é um arquivo, uma linha na tabela de `layers/mod.rs` e uma no
catálogo `trail.ts`. Cada um é de um tipo:

- **reescreve** (url, escape): troca um caractere aqui e ali;
- **adivinha** (base64, hex): texto comum pode parecer disfarçado e virar ruído;
- **abre** (gzip, zlib): tem cabeçalho próprio, e abrir explica os bytes.

O motor também diz se a ausência de rastro significa algo: `opaque` (cifrado ou
em formato desconhecido) e `cut` (parte não foi vista). A captura acrescenta
`damaged` (a gravação perdeu o conteúdo).

### Medido

O `.wasm` tem 56 KB. No Node, numa máquina de desenvolvimento, com dados
inventados:

| Gravação | Busca |
| --- | --- |
| 1.500 envios de 2 KB | 0,5 s |
| Um corpo de 5 MB | 0,4 a 0,6 s |
| 200 corpos compactados, 200 KB cada depois de abertos | 4,6 s |

## O lado TypeScript

```
src/domain/trace/
  recording.ts     Dispatch, Surface
  trail.ts         Trail, o que não foi lido e o catálogo de passos
src/infrastructure/trace/
  har.ts           a Captura
  engine.ts        fala com o módulo
  traceRecording.ts  procura em tudo que saiu
  evidence.ts      recorta o trecho real que a tela mostra como prova
  trace.worker.ts  lê o arquivo e procura fora da tela
src/domain/trace/
  marker.ts        a marca
  site.ts          de quem é um endereço
  report.ts        o Laudo: destinos, em um grupo cada
src/application/use-cases/trace/TraceVisit.ts
src/presentation/tracer/   as quatro telas: início, guia, leitura e resultado
src/presentation/tool/     o que é igual nas duas ferramentas
```

A prova nunca é inventada: onde o trecho não pode ser mostrado (compactado, ou
digital em MD5), a tela diz isso, em vez de desenhar um valor.

A marca fica guardada no navegador. Se ela mudasse a cada visita, uma gravação
antiga pareceria limpa.

Um teste mantém o catálogo do TypeScript igual à tabela do Rust, como já existe.

## Regras que não podem quebrar

1. **Só há rastro com prova:** a marca inteira, ou uma digital dela inteira.
2. **Todo laudo diz o que não foi lido.** "Não achei" nunca aparece sozinho.
3. **A marca é inventada.** A ferramenta não pede o e-mail real de ninguém.
4. **O laudo descreve, não acusa:** "recebeu", nunca "roubou".
5. **Todo trabalho tem limite.** Ao bater nele, o trecho conta como não lido.
6. **Nada sai da página**, garantido pela política de rede.

## O que ainda é difícil

| Problema | Proposta |
| --- | --- |
| Binário vem no HAR como um caractere por byte | A Captura entrega os bytes; o texto comum segue em UTF-8 |
| Imagem enviada por formulário chega estragada na gravação do Chrome | Conta como `damaged`. O texto em volta ainda é lido |
| `loja.com.br` e `api.loja.com.br` são o mesmo dono | Lista curta de sufixos, e a pessoa pode corrigir: "este é meu" |
| Terceiro escondido num subdomínio do site | Não dá para ver na gravação. O laudo avisa |
| Gravador de tela manda letra por letra, ou com asteriscos | Fora da primeira versão. A tela diz "não achei seu e-mail inteiro" |
| Nome da empresa por trás do domínio | Catálogo pequeno e conferido. Sem certeza, só o domínio |

## Ordem

1. ~~Motor em Rust.~~ Feito.
2. ~~Captura do HAR do Chrome.~~ Feito. Firefox e Safari por medir.
3. ~~Uma gravação real.~~ Feita, e surpreendeu. Falta uma pessoa gravar sozinha.
4. ~~Laudo, tela, idiomas.~~ Feito.
