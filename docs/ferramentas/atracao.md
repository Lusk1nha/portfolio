# Como atrair gente

## O que esperar

Página nova em domínio pouco conhecido demora semanas ou meses para aparecer no Google, e pode não aparecer. Ninguém garante viralizar. Por isso o plano usa vários canais e mede cada um.

## Canais

### 1. Busca (o que cresce sozinho)
Cada ferramenta ganha:

- uma URL com a pergunta, como `/ferramentas/remover-token-de-log`;
- título e descrição com as palavras que a pessoa digita;
- HTML pré-renderizado com explicação, exemplo e perguntas frequentes reais;
- dados estruturados, imagem de compartilhamento e entrada no sitemap;
- links para as outras ferramentas e para o projeto relacionado.

Evitar: várias páginas quase iguais trocando só uma palavra. O Google trata produção em massa sem valor como [spam](https://developers.google.com/search/docs/essentials/spam-policies), feita por IA ou não.

### 2. Comunidades (o empurrão inicial)
Um lançamento por ferramenta, contando o problema e como foi resolvido:

| Onde | Ângulo |
| --- | --- |
| TabNews | Como funciona por dentro, em português |
| LinkedIn | O problema em uma frase, link no post ou onde render melhor |
| Reddit (comunidades de dev) | Pedir crítica; ler as regras antes |
| Hacker News, "Show HN" | Só com versão em inglês e algo tecnicamente interessante |
| Comunidade Power Platform | Para a ferramenta de datas |

Publicar e responder fica em um perfil pessoal.

### 3. Código aberto
O motor em Rust em repositório ou pasta própria, com README, demonstração e link. Candidatar a listas do tipo _awesome_ quando estiver maduro.

### 4. Produto que se espalha
- Resultado com um rodapé discreto: "limpo em lucaspedro.dev" (desligável).
- Exemplo carregável por link, **sem dado da pessoa na URL**.

## Do visitante ao contato

Ferramenta → "feito por Lucas" com uma linha de contexto → estudo de caso relacionado → contato.

Uma chamada discreta depois do resultado. Nada de modal, nada de pedir e-mail para liberar.

## O que medir

| Pergunta | Onde |
| --- | --- |
| Aparece no Google, e para qual busca? | Search Console |
| De onde veio a visita? | Links com `utm_source` |
| Usou de fato? | Visitas à rota `…/resultado` (a testar) |
| Chegou ao portfólio ou ao contato? | Funil no Clarity, nas páginas fora das ferramentas |

O endereço leva só o nome da ferramenta. **Nunca conteúdo, nome de arquivo ou valores.**

## Revisão

A cada 4 semanas, juntar os números em `docs/ferramentas/revisoes/AAAA-MM-DD.md` e decidir: melhorar, criar a próxima ou parar.
