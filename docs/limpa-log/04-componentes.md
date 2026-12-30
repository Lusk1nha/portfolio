# 4. Componentes: site e shadcn

O site ainda não usa shadcn, mas tem componentes próprios no mesmo formato.

**Escolha**

- **Do site:** `Button`, `Card`, `Badge`, `Logo`, `Flag`, seletor de tema, tema e
  tipografia.
- **Do shadcn (Radix):** `Textarea`, `Dialog`, `DropdownMenu` (idioma), `Tabs`,
  `Slider` (antes e depois) e `Toggle` (categorias).

**Motivo:** o que já existe mantém a identidade; o shadcn entra onde há
comportamento difícil de acertar (foco, teclado, leitor de tela).

**Cuidados**

- No shadcn, `accent` e `muted` são fundos; no site, são o laranja e o texto
  apagado. As classes copiadas são reescritas para os nomes do site.
- Custo medido: cerca de 57 KB gzip além do React, só na ferramenta. O `Dialog`
  já está no projeto, por causa do `cmdk`.
