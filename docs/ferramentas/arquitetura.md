# Arquitetura

## O que já existe e dá para reaproveitar

- Três crates em `wasm/` (`gravity`, `planet`, `light`) e `scripts/build-wasm.mjs`; os `.wasm` são versionados.
- A CSP em `vercel.json` já permite `wasm-unsafe-eval`.
- Pré-renderização de todas as páginas (`scripts/prerender.mjs`).
- Camadas `domain` / `application` / `infrastructure` / `presentation`, com o lint vigiando.
- Geração de PDF com `@react-pdf/renderer`.
- Orçamento de bundle por rota.

## Fluxo de uma ferramenta

```
React (formulário, resultado)
  → porta em domain/tools/<nome>     tipos e regras puras
  → adaptador em infrastructure/tools/<nome>
  → Web Worker
  → módulo WebAssembly (wasm/<nome>)
```

- O Worker evita travar a tela com arquivo grande.
- A lógica fica no Rust; o React só mostra.
- Sem servidor. Se uma ferramenta precisar de um, ela quebra a regra 1 e precisa ser rediscutida.

## Onde mexer para acrescentar uma ferramenta

1. `wasm/<nome>/` e uma linha em `scripts/build-wasm.mjs` (hoje o script é voltado ao lab e precisa ser generalizado).
2. `src/domain/tools/` com um registro por ferramenta, como já é feito com experimentos.
3. Rotas `/ferramentas` e `/ferramentas/<slug>` no catálogo de páginas.
4. Textos, SEO, imagem de compartilhamento.
5. Testes.

## Idiomas

O site tem cinco. Ferramentas começam em **português**, depois inglês. Isso é novo para o roteamento e o sitemap, que hoje geram todas as páginas em todos os idiomas. Precisa ser resolvido na fundação.

## Privacidade: o ponto que não pode falhar

O Clarity **grava a sessão**. Numa página em que a pessoa cola um log ou abre um extrato, o resultado apareceria na gravação, e a promessa de "nada sai do navegador" seria falsa.

Decisão proposta:

- **Não carregar o Clarity nas páginas de ferramenta.** Mascarar com `data-clarity-mask` seria a segunda opção, e um esquecimento vazaria dado.
- Medir essas páginas com a contagem de páginas do Vercel (sem cookies) e o Search Console.
- O plano grátis não tem eventos personalizados. Ver [custo-zero.md](custo-zero.md).
- Teste e2e que usa a ferramenta e falha se sair alguma requisição com o conteúdo.
- Atualizar `privacy.data.ts`.
- Cuidado com a navegação sem recarregar: quem chega a uma ferramenta vindo de outra página pode já ter o Clarity ativo. A rota de ferramenta precisa abrir com carregamento completo, e o teste precisa cobrir esse caminho.

## Desempenho

- Nada de ferramenta entra no pacote inicial. O WebAssembly baixa na primeira ação.
- Cada rota nova ganha orçamento em `scripts/budgets.json`.
- **Antes de tudo:** em 29/12/2026 o CI do `master` falhava porque a página `pt` passava do limite. Corrigir primeiro.

## Testes

- Rust: testes de unidade e arquivos de exemplo, inclusive quebrados.
- Arquivo malformado nunca derruba a página: mostra erro claro.
- Exemplos só com dados inventados. Nenhum extrato ou log real no repositório.
