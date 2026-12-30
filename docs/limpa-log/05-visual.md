# 5. Buraco negro e animações

**Opções:** copiar o código do protótipo, ou extrair o desenho do buraco negro
da home para os dois usarem.

**Escolha:** extrair. `presentation/backdrop` passa a expor o desenho (céu,
pontos, poeira); a home e a ferramenta decidem onde ele fica e quando. A física
continua em `domain/motion/dust.ts`.

**Motivo:** um só buraco negro para manter. A home precisa continuar igual.

**Animações**

- Entrada: título e caixa sobem em sequência.
- Limpando: cada segredo se desfaz em poeira no lugar onde está e o buraco
  incandesce.
- Resultado: o buraco viaja até o topo, o contador sobe e as linhas entram em
  cascata.
- Respostas ao toque em botões, abas, marcadores e arraste de arquivo.
- Tudo pulável, nada atrasa o botão de copiar, e `prefers-reduced-motion` e a
  preferência de movimento do site são respeitados.
- Sem biblioteca de animação: CSS e o canvas.
