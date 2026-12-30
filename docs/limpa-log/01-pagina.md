# 1. Página própria, fora do app

**Opções**

- Rota dentro do app React: navegação sem recarregar, mas herda o Clarity, o
  Vercel Analytics e a CSP do site.
- Documento próprio, como segunda entrada do Vite: recarrega ao entrar e sair.

**Escolha:** documento próprio, com build próprio
(`vite.redactor.config.ts`). Num build só, os dois dividiam pedaços e o pacote
inicial do site crescia cerca de 1 KB. O preço: a ferramenta não reaproveita o
React que o site já deixou em cache.

**Motivo:** é a única forma de a página não carregar script de medição e ter
regras mais duras. O código continua sendo o do site (tema, componentes,
idiomas, física da poeira).

**Consequências**

- URLs como as do site: `/limpa-log`, `/pt/limpa-log` e os outros idiomas,
  pré-renderizadas.
- A troca de idioma acontece sem recarregar, para não perder o texto colado. Os
  cinco dicionários vão juntos e nada é buscado depois.
- O pacote inicial do site não pode crescer. Conferir com `pnpm budget`,
  inclusive o CSS: as classes da ferramenta ficam fora do CSS do site.
